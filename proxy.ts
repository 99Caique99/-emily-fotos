import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolverSupabaseUrl, resolverSupabaseAnonKey } from "@/lib/supabase/env";

/**
 * Roda em toda requisição de página: renova o cookie de sessão do Supabase
 * e aplica RBAC de rota (admin só entra em /admin, cliente só em
 * /minhas-galerias). Isso é a barreira antes mesmo da página carregar —
 * as policies de RLS no banco são a segunda barreira, caso algo aqui falhe.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    resolverSupabaseUrl(),
    resolverSupabaseAnonKey(),
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const ehRotaAdmin = path.startsWith("/admin");
  const ehRotaCliente = path.startsWith("/minhas-galerias");

  if ((ehRotaAdmin || ehRotaCliente) && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", path);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (ehRotaAdmin || ehRotaCliente || path === "/login")) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();

    if (path === "/login") {
      return NextResponse.redirect(new URL(profile?.role === "admin" ? "/admin" : "/minhas-galerias", request.url));
    }
    if (ehRotaAdmin && profile?.role !== "admin") {
      return NextResponse.redirect(new URL("/minhas-galerias", request.url));
    }
    if (ehRotaCliente && profile?.role !== "client") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/minhas-galerias/:path*", "/login"],
};
