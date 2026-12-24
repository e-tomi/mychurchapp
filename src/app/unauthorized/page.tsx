
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">
          Access Denied
        </h1>

        <p className="mt-4 text-gray-600">
          Your account does not have active administrator
          permissions for MyChurchApp.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Please contact your church administrator if you
          believe this is a mistake.
        </p>

        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          Return to Login
        </Link>
      </div>
    </main>
  );
}
