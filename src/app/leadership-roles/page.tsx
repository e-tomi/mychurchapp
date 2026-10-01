import { createClient } from "@/lib/supabase/server";
import LeadershipRolesClient from "./leadership-roles-client";

export default async function LeadershipRolesPage() {
  const supabase = await createClient();

  const { data: roles, error } = await supabase
    .from("leadership_roles")
    .select("id, name, description, is_active")
    .order("name", { ascending: true });

  if (error) {
    return (
      <main className="p-6 md:p-8">
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load leadership roles.
        </div>
      </main>
    );
  }

  return (
    <LeadershipRolesClient initialRoles={roles ?? []} />
  );
}