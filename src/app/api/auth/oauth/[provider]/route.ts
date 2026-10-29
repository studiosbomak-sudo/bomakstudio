import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  buildAuthorizeUrl,
  getOAuthProviderSettings,
  OAUTH_PROVIDERS,
} from "@/lib/oauth";
import type { OAuthProviderId } from "@/lib/types";

function isProvider(value: string): value is OAuthProviderId {
  return (OAUTH_PROVIDERS as string[]).includes(value);
}

function safeNext(next: string | null) {
  if (!next || !next.startsWith("/")) return "/dashboard";
  if (next.startsWith("//")) return "/dashboard";
  return next;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: raw } = await context.params;
  if (!isProvider(raw)) {
    return NextResponse.json({ error: "Unknown provider" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const next = safeNext(searchParams.get("next"));

  try {
    const [settings] = await getOAuthProviderSettings(raw);
    if (
      !settings?.enabled ||
      !settings.client_id ||
      !settings.client_secret
    ) {
      return NextResponse.redirect(
        new URL(
          `/login?error=${encodeURIComponent(`${raw} sign-in is not enabled`)}`,
          request.url,
        ),
      );
    }

    const state = crypto.randomUUID();
    const cookieStore = await cookies();
    cookieStore.set(
      "bomak_oauth",
      JSON.stringify({ state, provider: raw, next }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 10,
      },
    );

    const url = buildAuthorizeUrl(raw, settings.client_id, state);
    return NextResponse.redirect(url);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "OAuth start failed";
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(message)}`, request.url),
    );
  }
}
