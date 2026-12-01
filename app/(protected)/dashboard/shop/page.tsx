import { redirect } from "next/navigation";
import { loginForCurrentPage } from "@/lib/navigation/login-return";
import { PageHead } from "@/components/comic/page-head";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/roles";
import { DashboardNav } from "../dashboard-nav";
import { ShopItemsManager } from "./shop-items-manager";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function ShopManagementPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(await loginForCurrentPage("/dashboard/shop"));
  }

  if (!(await isAdmin())) {
    redirect("/");
  }

  return (
    <div>
      <PageHead caption="Administration" title="Gestion des récompenses">
        Gérez les portraits, décors, vaisseaux et titres du vestiaire. Chaque pièce peut rejoindre un album ou être réservée à ses propriétaires.
      </PageHead>

      <div className="eq-container eq-section">
        <DashboardNav />
        <ShopItemsManager />
      </div>
    </div>
  );
}
