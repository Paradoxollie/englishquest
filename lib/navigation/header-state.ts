import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { courseCount } from "@/lib/courses/data";
import { getEquippedHeaderLook, getEquippedOrnament, getEquippedPortraitUrl } from "@/lib/shop/equipped-portrait";
import type { ProfileRole } from "@/types/profile";
import { guestHeaderState, type HeaderState } from "./header-state-types";
export { guestHeaderState } from "./header-state-types";
export type { HeaderState, HeaderFocusCourse, HeaderFocusGame } from "./header-state-types";

async function loadEquippedLook(adminClient: ReturnType<typeof createSupabaseAdminClient>, userId: string) {
  if (typeof getEquippedHeaderLook === "function") {
    return getEquippedHeaderLook(adminClient, userId).catch(() => ({ avatarUrl: null, ornament: null }));
  }
  const [avatarUrl, ornament] = await Promise.all([
    getEquippedPortraitUrl(adminClient, userId).catch(() => null),
    typeof getEquippedOrnament === "function" ? getEquippedOrnament(adminClient, userId).catch(() => null) : Promise.resolve(null),
  ]);
  return { avatarUrl, ornament };
}

export async function getHeaderState(userId: string | null): Promise<HeaderState> {
  if (!userId) {
    return guestHeaderState;
  }

  try {
    const adminClient = createSupabaseAdminClient();
    const [{ data: profile }, look, completedCount, contactReplies] = await Promise.all([
      adminClient.from("profiles").select("username, role").eq("id", userId).maybeSingle(),
      loadEquippedLook(adminClient, userId),
      adminClient
        .from("user_course_progress")
        .select("id", { head: true, count: "exact" })
        .eq("user_id", userId)
        .eq("status", "completed")
        .then(({ count }) => count ?? 0, () => 0),
      adminClient.from("contact_messages").select("id", { head: true, count: "exact" })
        .eq("user_id", userId).eq("replied", true).not("reply_notice", "is", null)
        .then(({ count }) => count ?? 0, () => 0),
    ]);
    const role = (profile?.role as ProfileRole | undefined) ?? null;
    const completionRate = courseCount > 0 ? Math.min(100, Math.round((completedCount / courseCount) * 100)) : 0;

    return {
      isAuthenticated: true,
      username: profile?.username ?? null,
      avatarUrl: look.avatarUrl,
      ornament: look.ornament,
      role,
      completionRate,
      canAccessDashboard: role === "admin",
      contactReplies,
      canAccessTeachers: role === "teacher" || role === "admin",
      focusCourse: null,
      focusGame: null,
    };
  } catch {
    return {
      ...guestHeaderState,
      isAuthenticated: true,
    };
  }
}
