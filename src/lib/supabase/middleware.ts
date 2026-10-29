import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseEnv } from "./env";

const ADMIN_LOGIN_PATH = "/studio-control/login";

function isSafeClientNext(path: string | null) {
  if (!path) return false;
  if (!path.startsWith("/")) return false;
  if (path.startsWith("/admin")) return false;
  if (path.startsWith("/studio-control")) return false;
  if (path.startsWith("//")) return false;
  return true;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!hasSupabaseEnv()) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isClientAuthRoute =
    path.startsWith("/login") || path.startsWith("/signup");
  const isAdminLogin = path === ADMIN_LOGIN_PATH;
  const isDashboard = path.startsWith("/dashboard");
  const isAdmin = path.startsWith("/admin");

  if (isAdmin && !user) {
    const url = request.nextUrl.clone();
    url.pathname = ADMIN_LOGIN_PATH;
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (isDashboard && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  let role: string | null = null;
  if (user && (isAdmin || isAdminLogin || isClientAuthRoute)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    role = profile?.role ?? null;
  }

  if (isAdmin && user) {
    if (role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  if (isAdminLogin) {
    if (user) {
      const url = request.nextUrl.clone();
      if (role === "admin") {
        const next = request.nextUrl.searchParams.get("next");
        url.pathname =
          next && next.startsWith("/admin") ? next : "/admin";
        url.search = "";
      } else {
        url.pathname = "/dashboard";
        url.search = "";
      }
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  if (isClientAuthRoute && user) {
    const url = request.nextUrl.clone();
    const next = request.nextUrl.searchParams.get("next");
    url.pathname = isSafeClientNext(next) ? next! : "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isClientAuthRoute && !user) {
    const next = request.nextUrl.searchParams.get("next");
    if (next && !isSafeClientNext(next)) {
      const url = request.nextUrl.clone();
      url.searchParams.delete("next");
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
