import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { OAuthProviderId, OAuthProviderSettings } from "@/lib/types";

export const OAUTH_PROVIDERS: OAuthProviderId[] = ["google", "github"];

export function getSiteOrigin() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function oauthCallbackUrl(provider: OAuthProviderId) {
  return `${getSiteOrigin()}/api/auth/oauth/${provider}/callback`;
}

export function maskSecret(secret: string | null | undefined) {
  if (!secret) return "";
  if (secret.length <= 8) return "••••••••";
  return `${secret.slice(0, 4)}••••${secret.slice(-4)}`;
}

export async function getOAuthProviderSettings(
  provider?: OAuthProviderId,
): Promise<OAuthProviderSettings[]> {
  const admin = createAdminClient();
  let query = admin.from("oauth_provider_settings").select("*").order("provider");
  if (provider) query = query.eq("provider", provider);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as OAuthProviderSettings[]) ?? [];
}

export async function getEnabledPublicProviders() {
  try {
    const rows = await getOAuthProviderSettings();
    return rows
      .filter((row) => row.enabled && Boolean(row.client_id) && Boolean(row.client_secret))
      .map((row) => ({
        id: row.provider,
        enabled: true as const,
        configured: true as const,
      }));
  } catch {
    return [];
  }
}

type GoogleTokenResponse = {
  access_token: string;
  id_token?: string;
  token_type: string;
  expires_in: number;
};

type GoogleUserInfo = {
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  sub: string;
};

type GitHubTokenResponse = {
  access_token: string;
  token_type: string;
  scope: string;
};

type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string | null;
  email: string | null;
};

export function buildAuthorizeUrl(
  provider: OAuthProviderId,
  clientId: string,
  state: string,
) {
  const redirectUri = oauthCallbackUrl(provider);
  if (provider === "google") {
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", state);
    url.searchParams.set("access_type", "online");
    url.searchParams.set("prompt", "select_account");
    return url.toString();
  }

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", state);
  return url.toString();
}

async function exchangeGoogleCode(code: string, clientId: string, clientSecret: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: oauthCallbackUrl("google"),
      grant_type: "authorization_code",
    }),
  });
  const data = (await res.json()) as GoogleTokenResponse & { error?: string };
  if (!res.ok) throw new Error(data.error || "Google token exchange failed");

  const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${data.access_token}` },
  });
  const profile = (await profileRes.json()) as GoogleUserInfo & { error?: string };
  if (!profileRes.ok || !profile.email) {
    throw new Error("Could not load Google profile");
  }
  return {
    email: profile.email,
    fullName: profile.name ?? null,
    avatarUrl: profile.picture ?? null,
    providerUserId: profile.sub,
  };
}

async function exchangeGitHubCode(code: string, clientId: string, clientSecret: string) {
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: oauthCallbackUrl("github"),
    }),
  });
  const tokenData = (await tokenRes.json()) as GitHubTokenResponse & {
    error?: string;
    error_description?: string;
  };
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || "GitHub token failed");
  }

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "bomak-studios",
    },
  });
  const user = (await userRes.json()) as GitHubUser;
  if (!userRes.ok) throw new Error("Could not load GitHub profile");

  let email = user.email;
  if (!email) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "bomak-studios",
      },
    });
    const emails = (await emailsRes.json()) as Array<{
      email: string;
      primary: boolean;
      verified: boolean;
    }>;
    email =
      emails.find((item) => item.primary && item.verified)?.email ||
      emails.find((item) => item.verified)?.email ||
      null;
  }
  if (!email) throw new Error("GitHub account has no verified email");

  return {
    email,
    fullName: user.name || user.login,
    avatarUrl: user.avatar_url,
    providerUserId: String(user.id),
  };
}

export async function exchangeOAuthCode(
  provider: OAuthProviderId,
  code: string,
  clientId: string,
  clientSecret: string,
) {
  if (provider === "google") {
    return exchangeGoogleCode(code, clientId, clientSecret);
  }
  return exchangeGitHubCode(code, clientId, clientSecret);
}

/** Create or update the auth user, then establish a cookie session. */
export async function signInWithOAuthProfile(input: {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  provider: OAuthProviderId;
}) {
  const admin = createAdminClient();
  const email = input.email.trim().toLowerCase();

  const { error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: {
      full_name: input.fullName,
      avatar_url: input.avatarUrl,
      oauth_provider: input.provider,
    },
  });

  if (createError) {
    const msg = createError.message.toLowerCase();
    if (!msg.includes("already") && !msg.includes("registered")) {
      throw new Error(createError.message);
    }
  }

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (linkError || !linkData.properties?.hashed_token || !linkData.user) {
    throw new Error(linkError?.message || "Could not create session link");
  }

  const userId = linkData.user.id;
  await admin.auth.admin.updateUserById(userId, {
    user_metadata: {
      ...linkData.user.user_metadata,
      full_name: input.fullName ?? linkData.user.user_metadata?.full_name,
      avatar_url: input.avatarUrl ?? linkData.user.user_metadata?.avatar_url,
      oauth_provider: input.provider,
    },
  });

  await admin.from("profiles").upsert({
    id: userId,
    email,
    full_name: input.fullName,
    avatar_url: input.avatarUrl,
  });

  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.verifyOtp({
    type: "email",
    token_hash: linkData.properties.hashed_token,
  });
  if (verifyError) throw new Error(verifyError.message);

  return { userId, email };
}
