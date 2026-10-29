import { NextResponse } from "next/server";
import { getEnabledPublicProviders } from "@/lib/oauth";

export async function GET() {
  const providers = await getEnabledPublicProviders();
  return NextResponse.json({ providers });
}
