import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type MemberPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function MemberPage({
  params,
}: MemberPageProps) {
  const { id } = await params;

  const supabase = await createClient();

    const { data: member, error } = await supabase
    .from("members")
    .select(`
        id,
        member_id,
        first_name,
        last_name,
        gender,
        phone,
        email,
        address,
        birth_day,
        birth_month,
        is_worker,
        is_leader,
        is_active,
        notes,
        church_families (
        name
        ),
        member_departments (
        departments (
            id,
            name
        )
        ),
        member_leadership_roles (
        leadership_role_id,
        leadership_roles (
            id,
            name
        )
        )
    `)
    .eq("id", id)
    .single();

  if (error || !member) {
    notFound();
  }

  const family = Array.isArray(member.church_families)
    ? member.church_families[0]
    : member.church_families;

  const monthNames = [
    "",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const birthday =
    member.birth_day && member.birth_month
      ? `${member.birth_day} ${monthNames[member.birth_month]}`
      : "Not provided";

  return (
    <main className="p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/members"
              className="text-sm text-accent hover:underline"
            >
              ← Back to members
            </Link>

            <h1 className="mt-4 text-3xl font-bold">
              {member.first_name} {member.last_name}
            </h1>

            <p className="mt-1 text-sm text-muted">
              CH-{String(member.member_id).padStart(6, "0")}
            </p>
          </div>

          <Link
            href={`/members/${member.id}/edit`}
            className="inline-flex items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            Edit member
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section className="rounded-lg border bg-surface p-6">
            <h2 className="text-lg font-semibold">
              Personal information
            </h2>

            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm text-muted">Gender</dt>
                <dd className="mt-1">{member.gender}</dd>
              </div>

              <div>
                <dt className="text-sm text-muted">Birthday</dt>
                <dd className="mt-1">{birthday}</dd>
              </div>

              <div>
                <dt className="text-sm text-muted">Church family</dt>
                <dd className="mt-1">{family?.name ?? "Not assigned"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border bg-surface p-6">
            <h2 className="text-lg font-semibold">
              Contact information
            </h2>

            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm text-muted">Phone</dt>
                <dd className="mt-1">{member.phone || "Not provided"}</dd>
              </div>

              <div>
                <dt className="text-sm text-muted">Email</dt>
                <dd className="mt-1">{member.email || "Not provided"}</dd>
              </div>

              <div>
                <dt className="text-sm text-muted">Address</dt>
                <dd className="mt-1 whitespace-pre-wrap">
                  {member.address || "Not provided"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border bg-surface p-6">
            <h2 className="text-lg font-semibold">
              Church involvement
            </h2>

            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm text-muted">Worker</dt>
                <dd className="mt-1">
                  {member.is_worker ? "Yes" : "No"}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-muted">Leader</dt>
                <dd className="mt-1">
                  {member.is_leader ? "Yes" : "No"}
                </dd>
              </div>

            <div>
            <p className="text-sm text-muted">Departments</p>

            {!member.is_worker ? (
                <p className="mt-1">None</p>
            ) : member.member_departments?.length ? (
                <div className="mt-1 flex flex-wrap gap-2">
              {member.member_departments.flatMap((item) =>
                item.departments.map((department) => (
                <span
                  key={department.id}
                  className="rounded-full bg-accent-soft px-3 py-1 text-sm text-accent"
                >
                  {department.name}
                </span>
                )),
              )}
                </div>
            ) : (
                <p className="mt-1">No departments assigned</p>
            )}
            </div>

            <div>
            <p className="text-sm text-muted">Leadership roles</p>

            {!member.is_leader ? (
                <p className="mt-1">None</p>
            ) : member.member_leadership_roles?.length ? (
                <div className="mt-1 flex flex-wrap gap-2">
              {member.member_leadership_roles.flatMap((item) =>
                item.leadership_roles.map((role) => (
                <span
                  key={role.id}
                  className="rounded-full bg-accent-soft px-3 py-1 text-sm text-accent"
                >
                  {role.name}
                </span>
                )),
              )}
                </div>
            ) : (
                <p className="mt-1">No leadership roles assigned</p>
            )}
            </div>

              <div>
                <dt className="text-sm text-muted">Status</dt>
                <dd className="mt-1">
                  {member.is_active ? "Active" : "Inactive"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border bg-surface p-6">
            <h2 className="text-lg font-semibold">
              Notes
            </h2>

            <p className="mt-5 whitespace-pre-wrap text-foreground">
              {member.notes || "No notes"}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}