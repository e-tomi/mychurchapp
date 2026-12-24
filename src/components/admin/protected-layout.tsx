
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "./admin-navigation";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Require authentication
  if (!user) {
    redirect("/login");
  }

  // Require an active administrator
  const { data: isActiveAdmin, error } = await supabase.rpc(
    "is_active_admin"
  );

  if (error || !isActiveAdmin) {
    redirect("/unauthorized");
  }

  return (
    <>
      <AdminNavigation />
      {children}
    </>
  );
}
