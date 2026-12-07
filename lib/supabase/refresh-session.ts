import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const HOME_AUTH_TIMEOUT_MS = 5000;

export async function forwardWithSupabaseSession(
  request: NextRequest,
  headers: Headers,
  options?: { redirectHomeIfAuthenticated?: boolean }
) {
  let response = NextResponse.next({ request: { headers } });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name))) {
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value, options: cookieOptions } of cookiesToSet) {
          if (cookieOptions.maxAge === 0) request.cookies.delete(name);
          else request.cookies.set(name, value);
        }
        headers.set("cookie", request.cookies.toString());
        response = NextResponse.next({ request: { headers } });
        for (const { name, value, options: cookieOptions } of cookiesToSet) response.cookies.set(name, value, cookieOptions);
        response.headers.set("Cache-Control", "private, no-store");
      },
    },
  });

  // Renouvelle le cookie si nécessaire. Les pages vérifient ensuite l'identité avec getUser().
  const { data: { session } } = await supabase.auth.getSession();

  if (options?.redirectHomeIfAuthenticated && session?.user) {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        supabase.auth.getUser(),
        new Promise<null>((resolve) => {
          timerId = setTimeout(() => resolve(null), HOME_AUTH_TIMEOUT_MS);
        }),
      ]);
      if (result?.data?.user) {
        const redirectResponse = NextResponse.redirect(new URL("/home", request.url));
        for (const cookie of response.cookies.getAll()) {
          redirectResponse.cookies.set(cookie);
        }
        redirectResponse.headers.set("Cache-Control", "private, no-store");
        return redirectResponse;
      }
    } catch {
      // Garde l'accueil public accessible si l'auth est momentanément indisponible.
    } finally {
      if (timerId !== undefined) clearTimeout(timerId);
    }
  }

  return response;
}
