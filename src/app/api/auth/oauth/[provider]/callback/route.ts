import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  exchangeOAuthCode,
  getOAuthProviderSettings,
  OAUTH_PROVIDERS,
  signInWithOAuthProfile,
} from "@/lib/oauth";
import type { OAuthProviderId } from "@/lib/types";

function isProvider(value: string): value is OAuthProviderId {
  return (OAUTH_PROVIDERS as string[]).includes(value);
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: raw } = await context.params;
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  const fail = (message: string, next = "/login") => {
    const path = next.startsWith("/studio-control")
      ? `/studio-control/login?error=${encodeURIComponent(message)}`
      : `/login?error=${encodeURIComponent(message)}`;
    return NextResponse.redirect(new URL(path, request.url));
  };

  if (!isProvider(raw)) return fail("Unknown provider");
  if (oauthError) return fail(oauthError);
  if (!code || !state) return fail("Missing OAuth code");

  const cookieStore = await cookies();
  const rawState = cookieStore.get("bomak_oauth")?.value;
  cookieStore.delete("bomak_oauth");

  let parsed: { state?: string; provider?: string; next?: string } = {};
  try {
    parsed = rawState ? JSON.parse(rawState) : {};
  } catch {
    return fail("Invalid OAuth state");
  }

  if (parsed.state !== state || parsed.provider !== raw) {
    return fail("OAuth state mismatch");
  }

  const nextPath =
    parsed.next && parsed.next.startsWith("/") && !parsed.next.startsWith("//")
      ? parsed.next
      : "/dashboard";

  try {
    const [settings] = await getOAuthProviderSettings(raw);
    if (
      !settings?.enabled ||
      !settings.client_id ||
      !settings.client_secret
    ) {
      return fail(`${raw} sign-in is not enabled`);
    }

    const profile = await exchangeOAuthCode(
      raw,
      code,
      settings.client_id,
      settings.client_secret,
    );

    await signInWithOAuthProfile({
      email: profile.email,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
      provider: raw,
    });

    return NextResponse.redirect(new URL(nextPath, request.url));
  } catch (err) {
    return fail(err instanceof Error ? err.message : "OAuth failed", nextPath);
  }
}
