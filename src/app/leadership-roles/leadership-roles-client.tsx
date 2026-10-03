"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LeadershipRole = {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
};

type Props = {
  initialRoles: LeadershipRole[];
};

export default function LeadershipRolesClient({
  initialRoles,
}: Props) {
  const supabase = createClient();

  const [roles, setRoles] = useState(initialRoles);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAddRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setError("Role name is required.");
      return;
    }

    setSaving(true);

    const { data, error } = await supabase
      .from("leadership_roles")
      .insert({
        name: trimmedName,
        description: trimmedDescription || null,
      })
      .select("id, name, description, is_active")
      .single();

    if (error) {
      if (error.code === "23505") {
        setError("A leadership role with that name already exists.");
      } else {
        setError("Unable to add leadership role.");
      }

      setSaving(false);
      return;
    }

    setRoles((current) =>
      [...current, data].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    );

    setName("");
    setDescription("");
    setSaving(false);
  }

  async function toggleRole(role: LeadershipRole) {
    setError("");

    const { error } = await supabase
      .from("leadership_roles")
      .update({
        is_active: !role.is_active,
      })
      .eq("id", role.id);

    if (error) {
      setError("Unable to update leadership role.");
      return;
    }

    setRoles((current) =>
      current.map((item) =>
        item.id === role.id
          ? { ...item, is_active: !item.is_active }
          : item,
      ),
    );
  }

  return (
    <main className="p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Leadership Roles</h1>

        <p className="mt-1 text-sm text-muted">
          Manage the leadership roles available to church members.
        </p>
      </div>

      <section className="mt-6 rounded-lg border bg-surface p-6">
        <h2 className="text-lg font-semibold">Add leadership role</h2>

        <form onSubmit={handleAddRole} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium"
            >
              Role name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="e.g. Pastor"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium"
            >
              Description
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              rows={3}
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Optional description"
            />
          </div>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add role"}
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-lg border bg-surface p-6">
        <h2 className="text-lg font-semibold">Leadership roles</h2>

        {roles.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No leadership roles have been added yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {roles.map((role) => (
              <div
                key={role.id}
                className="flex items-center justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">{role.name}</p>

                  {role.description && (
                    <p className="mt-1 text-sm text-muted">
                      {role.description}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-muted">
                    {role.is_active ? "Active" : "Inactive"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleRole(role)}
                  className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-background"
                >
                  {role.is_active ? "Deactivate" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}