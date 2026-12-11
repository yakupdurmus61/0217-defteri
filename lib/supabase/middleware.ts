import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (
    (pathname.startsWith("/siir-gonder") || pathname.startsWith("/profil")) &&
    !user
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/giris";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/yonetim")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/giris";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    const { data: profil } = await supabase
      .from("profiller")
      .select("rol")
      .eq("id", user.id)
      .maybeSingle();

    if (profil?.rol !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/siir-gonder";
      return NextResponse.redirect(url);
    }
  }

  if (pathname === "/giris" && user) {
    const { data: profil } = await supabase
      .from("profiller")
      .select("rol")
      .eq("id", user.id)
      .maybeSingle();

    const url = request.nextUrl.clone();
    url.pathname = profil?.rol === "admin" ? "/yonetim" : "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
