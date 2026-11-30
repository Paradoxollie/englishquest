"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isAuthRetryableFetchError, type User } from "@supabase/supabase-js";

type AuthContextType = {
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const lastUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let revision = 0;
    const supabase = createSupabaseBrowserClient();

    function updateUser(nextUser: User | null, refreshPage: boolean) {
      const nextUserId = nextUser?.id ?? null;
      const changed = lastUserIdRef.current !== nextUserId;
      lastUserIdRef.current = nextUserId;
      setUser((previous) => previous?.id === nextUser?.id && previous?.updated_at === nextUser?.updated_at ? previous : nextUser);
      setLoading(false);
      if (refreshPage && changed) router.refresh();
    }

    async function checkSession(refreshPage = false) {
      const read = ++revision;
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (!isMounted || read !== revision) return;
        if (isAuthRetryableFetchError(error)) {
          setLoading(false);
          return;
        }
        updateUser(session?.user ?? null, refreshPage);
      } catch (error) {
        console.error("Error checking session:", error);
        if (isMounted && read === revision) setLoading(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted || event === "INITIAL_SESSION") return;
      revision += 1;
      updateUser(session?.user ?? null, event === "SIGNED_IN" || event === "SIGNED_OUT");
    });

    // Les actions serveur changent les cookies sans émettre d'événement Supabase dans cet onglet.
    void checkSession();
    const onReturn = () => {
      if (document.visibilityState === "visible") void checkSession(true);
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) onReturn();
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("online", onReturn);

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("online", onReturn);
    };
  }, [pathname, router]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
