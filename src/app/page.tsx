import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-zinc-50">
      <div className="w-full max-w-2xl rounded border bg-white p-8 space-y-4">
        <h1 className="text-2xl font-semibold">Hospital Queue</h1>
        <p className="text-sm text-gray-600">
          WhatsApp-first appointment booking with AI-assisted routing, plus a staff dashboard for queue
          management.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link className="rounded bg-black text-white px-4 py-2 text-sm" href="/admin/dashboard">
            Open dashboard
          </Link>
          <Link className="rounded border px-4 py-2 text-sm" href="/login">
            Login
          </Link>
        </div>
        <div className="text-xs text-gray-500">
          Webhook endpoint: <code className="rounded bg-gray-100 px-1">/api/webhook/whatsapp</code>
        </div>
      </div>
    </main>
  );
}
