"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index++) {
    const character = line[index];

    if (character === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (character === "," && !inQuotes) {
      values.push(current);
      current = "";
    } else {
      current += character;
    }
  }

  values.push(current);

  return values;
}

type ParsedCsv = {
  headers: string[];
  rows: string[][];
};

type ImportRow = {
  rowNumber: number;
  values: Record<string, string>;
  errors: string[];
};

type NormalizedImportRow = {
  rowNumber: number;
  firstName: string;
  lastName: string;
  gender: "Male" | "Female";
  phone: string | null;
  email: string | null;
  address: string | null;
  birthDay: number | null;
  birthMonth: number | null;
  family: string | null;
  worker: boolean;
  leader: boolean;
  status: "Active" | "Inactive";
  notes: string | null;
  departments: string[];
  leadershipRoles: string[];
  errors: string[];
};

export default function ImportPage() {
  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");
  const [parsedCsv, setParsedCsv] = useState<ParsedCsv | null>(
  null,
);
  const [validatedRows, setValidatedRows] = useState<ImportRow[]>([]);
  const [normalizedRows, setNormalizedRows] = useState<
  NormalizedImportRow[]
>([]);
    const [families, setFamilies] = useState<string[]>([]);
    const [departments, setDepartments] = useState<string[]>([]);
    const [leadershipRoles, setLeadershipRoles] = useState<string[]>([]);
    const [showImportConfirmation, setShowImportConfirmation] =
  useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState("");
  const [error, setError] = useState("");

    useEffect(() => {
    async function loadImportOptions() {
        const supabase = createClient();

        const [
        familiesResult,
        departmentsResult,
        leadershipRolesResult,
        ] = await Promise.all([
        supabase
            .from("church_families")
            .select("name")
            .eq("is_active", true)
            .order("name"),

        supabase
            .from("departments")
            .select("name")
            .eq("is_active", true)
            .order("name"),

        supabase
            .from("leadership_roles")
            .select("name")
            .eq("is_active", true)
            .order("name"),
        ]);

        setFamilies(
        familiesResult.data?.map((item) => item.name) ?? [],
        );

        setDepartments(
        departmentsResult.data?.map((item) => item.name) ?? [],
        );

        setLeadershipRoles(
        leadershipRolesResult.data?.map((item) => item.name) ?? [],
        );
    }

    loadImportOptions();
    }, []);

    useEffect(() => {
    if (
        normalizedRows.length === 0 ||
        families.length === 0
    ) {
        return;
    }

    const hasLookupErrors = normalizedRows.some((row) =>
        row.errors.some(
        (error) =>
            error.includes("does not exist or is inactive."),
        ),
    );

    if (hasLookupErrors) {
        return;
    }

    const checkedRows = validateImportLookups(normalizedRows);

    const changed = checkedRows.some(
        (row, index) =>
        row.errors.length !== normalizedRows[index].errors.length,
    );

    if (changed) {
        setNormalizedRows(checkedRows);
    }
    }, [normalizedRows, families, departments, leadershipRoles]);

    function validateCsv(parsed: ParsedCsv): ImportRow[] {
    const requiredHeaders = [
        "First Name",
        "Last Name",
        "Gender",
    ];

    const normalizedHeaders = parsed.headers.map((header) =>
        header.trim().toLowerCase(),
    );

    const missingHeaders = requiredHeaders.filter(
        (header) =>
        !normalizedHeaders.includes(header.toLowerCase()),
    );

    if (missingHeaders.length > 0) {
        return [
        {
            rowNumber: 1,
            values: {},
            errors: [
            `Missing required columns: ${missingHeaders.join(", ")}`,
            ],
        },
        ];
    }

    return parsed.rows.map((row, index) => {
        const values: Record<string, string> = {};

        parsed.headers.forEach((header, columnIndex) => {
        values[header] = row[columnIndex]?.trim() ?? "";
        });

        const errors: string[] = [];

        if (!values["First Name"]) {
        errors.push("First Name is required.");
        }

        if (!values["Last Name"]) {
        errors.push("Last Name is required.");
        }

        if (!values["Gender"]) {
        errors.push("Gender is required.");
        } else if (
        !["Male", "Female"].includes(values["Gender"])
        ) {
        errors.push('Gender must be "Male" or "Female".');
        }

        if (values["Birth Day"]) {
        const day = Number(values["Birth Day"]);

        if (!Number.isInteger(day) || day < 1 || day > 31) {
            errors.push("Birth Day must be between 1 and 31.");
        }
        }

        if (values["Birth Month"]) {
        const month = Number(values["Birth Month"]);

        if (
            !Number.isInteger(month) ||
            month < 1 ||
            month > 12
        ) {
            errors.push("Birth Month must be between 1 and 12.");
        }
        }

        return {
        rowNumber: index + 2,
        values,
        errors,
        };
    });
    }

    function normalizeImportRows(
    rows: ImportRow[],
    ): NormalizedImportRow[] {
    return rows.map((row) => {
        const values = row.values;

        const workerValue = values["Worker"]?.trim().toLowerCase();
        const leaderValue = values["Leader"]?.trim().toLowerCase();
        const statusValue = values["Status"]?.trim().toLowerCase();

        const birthDayValue = values["Birth Day"]?.trim();
        const birthMonthValue = values["Birth Month"]?.trim();

        const departments =
        values["Departments"]
            ?.split(",")
            .map((department) => department.trim())
            .filter(Boolean) ?? [];

        const leadershipRoles =
        values["Leadership Roles"]
            ?.split(",")
            .map((role) => role.trim())
            .filter(Boolean) ?? [];

        return {
        rowNumber: row.rowNumber,
        firstName: values["First Name"] ?? "",
        lastName: values["Last Name"] ?? "",
        gender: values["Gender"] as "Male" | "Female",
        phone: values["Phone"] || null,
        email: values["Email"] || null,
        address: values["Address"] || null,
        birthDay: birthDayValue
            ? Number(birthDayValue)
            : null,
        birthMonth: birthMonthValue
            ? Number(birthMonthValue)
            : null,
        family: values["Family"] || null,
        worker: workerValue === "yes",
        leader: leaderValue === "yes",
        status: statusValue === "inactive"
            ? "Inactive"
            : "Active",
        notes: values["Notes"] || null,
        departments,
        leadershipRoles,
        errors: row.errors,
        };
    });
    }

    function validateImportLookups(
    rows: NormalizedImportRow[],
    ): NormalizedImportRow[] {
    const familySet = new Set(
        families.map((family) => family.toLowerCase()),
    );

    const departmentSet = new Set(
        departments.map((department) =>
        department.toLowerCase(),
        ),
    );

    const leadershipRoleSet = new Set(
        leadershipRoles.map((role) =>
        role.toLowerCase(),
        ),
    );

    return rows.map((row) => {
        const errors = [...row.errors];

        if (
        row.family &&
        !familySet.has(row.family.toLowerCase())
        ) {
        errors.push(
            `Family "${row.family}" does not exist or is inactive.`,
        );
        }

        row.departments.forEach((department) => {
        if (!departmentSet.has(department.toLowerCase())) {
            errors.push(
            `Department "${department}" does not exist or is inactive.`,
            );
        }
        });

        row.leadershipRoles.forEach((role) => {
        if (!leadershipRoleSet.has(role.toLowerCase())) {
            errors.push(
            `Leadership role "${role}" does not exist or is inactive.`,
            );
        }
        });

        return {
        ...row,
        errors,
        };
    });
    }

    const importHasErrors = normalizedRows.some(
    (row) => row.errors.length > 0,
    );

    const importReady =
    normalizedRows.length > 0 && !importHasErrors;

    async function handleImport() {
    setError("");
    setImportSuccess("");
    setIsImporting(true);

    const supabase = createClient();

    const importRows = normalizedRows.map((row) => ({
        firstName: row.firstName,
        lastName: row.lastName,
        gender: row.gender,
        phone: row.phone,
        email: row.email,
        address: row.address,
        birthDay: row.birthDay,
        birthMonth: row.birthMonth,
        family: row.family,
        worker: row.worker,
        leader: row.leader,
        status: row.status,
        notes: row.notes,
        departments: row.departments,
        leadershipRoles: row.leadershipRoles,
    }));

    const { data, error: importError } = await supabase.rpc(
        "import_members",
        {
        p_rows: importRows,
        },
    );

    if (importError) {
        setIsImporting(false);
        setError(
        importError.message || "Unable to import members.",
        );
        return;
    }

    setIsImporting(false);
    setShowImportConfirmation(false);
    setImportSuccess(
        `${data} member${data === 1 ? "" : "s"} imported successfully.`,
    );
    }
  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    setError("");

    const file = event.target.files?.[0];

    if (!file) {
      setFileName("");
      setCsvText("");
      setParsedCsv(null);
      setValidatedRows([]);
      setNormalizedRows([]);
      return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a CSV file.");
      setFileName("");
      setCsvText("");
      setParsedCsv(null);
      setValidatedRows([]);
      setNormalizedRows([]);
      return;
    }

    try {
      const text = await file.text();

      if (!text.trim()) {
        setError("The selected CSV file is empty.");
        setFileName("");
        setCsvText("");
        setParsedCsv(null);
        setValidatedRows([]);
        setNormalizedRows([]);
        return;
      }

    const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "");

    if (lines.length < 2) {
    setError(
        "The CSV must contain a header row and at least one data row.",
    );
    setFileName("");
    setCsvText("");
    setParsedCsv(null);
    setValidatedRows([]);
    setNormalizedRows([]);
    return;
    }

    const headers = parseCsvLine(lines[0]).map((header) =>
    header.trim(),
    );

    const rows = lines.slice(1).map((line) =>
    parseCsvLine(line),
    );

    const parsed: ParsedCsv = {
    headers,
    rows,
    };

    setFileName(file.name);
    setCsvText(text);
    setParsedCsv(parsed);
    const validated = validateCsv(parsed);

    setValidatedRows(validated);
    setNormalizedRows(normalizeImportRows(validated));
    } catch {
      setError("Unable to read the selected CSV file.");
      setFileName("");
      setCsvText("");
    }
  }

  return (
    <main className="p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Import Members</h1>

        <p className="mt-1 text-sm text-muted">
          Import member records from a CSV file.
        </p>
      </div>

      <section className="mt-6 rounded-lg border bg-surface p-6">
        <h2 className="text-lg font-semibold">Upload CSV</h2>

        <div className="mt-4">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="block w-full text-sm"
          />
        </div>

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {fileName && (
          <p className="mt-4 text-sm text-muted">
            Selected file: <strong>{fileName}</strong>
          </p>
        )}

        {csvText && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold">
              CSV preview
            </h3>

            <pre className="mt-2 max-h-80 overflow-auto rounded-md bg-background p-4 text-xs">
              {csvText}
            </pre>
            {parsedCsv && (
            <div className="mt-6">
                <h3 className="text-sm font-semibold">
                Structured preview
                </h3>

                <div className="mt-2 overflow-x-auto rounded-md border">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-background">
                    <tr>
                        {parsedCsv.headers.map((header) => (
                        <th
                            key={header}
                            className="border-b px-4 py-2 font-medium"
                        >
                            {header}
                        </th>
                        ))}
                    </tr>
                    </thead>

                    <tbody>
                    {parsedCsv.rows.slice(0, 10).map((row, rowIndex) => (
                        <tr key={rowIndex}>
                        {parsedCsv.headers.map((_, columnIndex) => (
                            <td
                            key={columnIndex}
                            className="border-b px-4 py-2"
                            >
                            {row[columnIndex] ?? ""}
                            </td>
                        ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>

                {parsedCsv.rows.length > 10 && (
                <p className="mt-2 text-xs text-muted">
                    Showing the first 10 rows of {parsedCsv.rows.length}.
                </p>
                )}
            </div>
            )}
            {normalizedRows.length > 0 && (
            <div className="mt-6">
                <h3 className="text-sm font-semibold">
                Import Preview
                </h3>

                <div className="mt-2 overflow-x-auto rounded-md border">
                <table className="min-w-full text-left text-sm">
                    <thead className="border-b bg-background">
                    <tr>
                        <th className="px-3 py-2">Row</th>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2">Gender</th>
                        <th className="px-3 py-2">Family</th>
                        <th className="px-3 py-2">Worker</th>
                        <th className="px-3 py-2">Leader</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Departments</th>
                    </tr>
                    </thead>

                    <tbody>
                    {normalizedRows.slice(0, 10).map((row) => (
                        <tr
                        key={row.rowNumber}
                        className="border-b last:border-b-0"
                        >
                        <td className="px-3 py-2">
                            {row.rowNumber}
                        </td>

                        <td className="px-3 py-2">
                            {row.firstName} {row.lastName}
                        </td>

                        <td className="px-3 py-2">
                            {row.gender}
                        </td>

                        <td className="px-3 py-2">
                            {row.family ?? "—"}
                        </td>

                        <td className="px-3 py-2">
                            {row.worker ? "Yes" : "No"}
                        </td>

                        <td className="px-3 py-2">
                            {row.leader ? "Yes" : "No"}
                        </td>

                        <td className="px-3 py-2">
                            {row.status}
                        </td>

                        <td className="px-3 py-2">
                            {row.departments.length > 0
                            ? row.departments.join(", ")
                            : "—"}
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>

                {normalizedRows.length > 10 && (
                <p className="mt-2 text-xs text-muted">
                    Showing the first 10 of {normalizedRows.length} rows.
                </p>
                )}
            </div>
            )}
            {normalizedRows.some(
            (row) => row.errors.length > 0,
            ) && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">
                Some import values do not match the current
                MyChurchApp configuration.
                </p>

                <div className="mt-2 space-y-1 text-sm text-red-700">
                {normalizedRows
                    .filter((row) => row.errors.length > 0)
                    .flatMap((row) =>
                    row.errors.map((error) => (
                        <p key={`${row.rowNumber}-${error}`}>
                        Row {row.rowNumber}: {error}
                        </p>
                    )),
                    )}
                </div>
            </div>
            )}
            {normalizedRows.length > 0 && (
            <div className="mt-6 rounded-md border p-4">
                {importReady ? (
                <>
                    <h3 className="text-sm font-semibold text-green-700">
                    Ready to import
                    </h3>

                    <p className="mt-1 text-sm text-green-700">
                    All {normalizedRows.length} rows passed validation.
                    </p>

                    <button
                    type="button"
                    onClick={() => setShowImportConfirmation(true)}
                    className="mt-4 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
                    >
                    Import Members
                    </button>
                </>
                ) : (
                <>
                    <h3 className="text-sm font-semibold text-red-700">
                    Import not ready
                    </h3>

                    <p className="mt-1 text-sm text-red-700">
                    Fix all validation errors before importing these
                    members.
                    </p>
                </>
                )}
            </div>
            )}
            {importSuccess && (
            <div className="mt-4 rounded-md border border-green-300 bg-green-50 p-4">
                <p className="text-sm font-medium text-green-700">
                {importSuccess}
                </p>
            </div>
            )}
            {showImportConfirmation && (
            <div className="mt-4 rounded-md border border-yellow-300 bg-yellow-50 p-4">
                <h3 className="text-sm font-semibold">
                Confirm Import
                </h3>

                <p className="mt-1 text-sm text-foreground">
                You are about to import{" "}
                <strong>{normalizedRows.length}</strong>{" "}
                member records.
                </p>

                <p className="mt-1 text-sm text-foreground">
                No records will be imported until you confirm.
                </p>

                <div className="mt-4 flex gap-2">
                <button
                    type="button"
                    onClick={() => setShowImportConfirmation(false)}
                    className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-background"
                >
                    Cancel
                </button>

                <button
                type="button"
                onClick={handleImport}
                disabled={isImporting}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                {isImporting ? "Importing..." : "Confirm Import"}
                </button>
                </div>
            </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}