import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import { maskSecret, OAUTH_PROVIDERS, oauthCallbackUrl } from "@/lib/oauth";
import type { OAuthProviderId } from "@/lib/types";

function isProvider(value: unknown): value is OAuthProviderId {
  return typeof value === "string" && (OAUTH_PROVIDERS as string[]).includes(value);
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("oauth_provider_settings")
    .select("*")
    .order("provider");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const rows = data ?? [];
  return NextResponse.json({
    providers: rows.map((row) => ({
      provider: row.provider,
      enabled: row.enabled,
      client_id: row.client_id ?? "",
      client_secret_masked: maskSecret(row.client_secret),
      has_secret: Boolean(row.client_secret),
      callback_url: oauthCallbackUrl(row.provider as OAuthProviderId),
      updated_at: row.updated_at,
    })),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  if (!isProvider(body.provider)) {
    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  }

  const enabled = Boolean(body.enabled);
  const clientId =
    typeof body.client_id === "string" ? body.client_id.trim() : "";
  const clientSecret =
    typeof body.client_secret === "string" ? body.client_secret.trim() : "";

  const payload: Record<string, unknown> = {
    enabled,
    client_id: clientId || null,
    updated_at: new Date().toISOString(),
  };

  // Only overwrite secret when a new value is provided (not the masked placeholder).
  if (clientSecret && !clientSecret.includes("•")) {
    payload.client_secret = clientSecret;
  }

  if (enabled && !clientId) {
    return NextResponse.json(
      { error: "Client ID is required to enable this provider" },
      { status: 400 },
    );
  }

  const { data: existing } = await auth.supabase
    .from("oauth_provider_settings")
    .select("client_secret")
    .eq("provider", body.provider)
    .maybeSingle();

  if (enabled && !payload.client_secret && !existing?.client_secret) {
    return NextResponse.json(
      { error: "Client secret is required to enable this provider" },
      { status: 400 },
    );
  }

  const { error } = await auth.supabase
    .from("oauth_provider_settings")
    .upsert({
      provider: body.provider,
      ...payload,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update",
    entity: "oauth_provider_settings",
    entityId: body.provider,
    meta: { enabled },
  });

  return NextResponse.json({ ok: true });
}
