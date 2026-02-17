import { SignIn } from "@clerk/nextjs";
import { isClerkEnabled } from "@/lib/auth/isClerkEnabled";

export default function LoginPage() {
  if (!isClerkEnabled()) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded border bg-white p-8 space-y-4">
          <h1 className="text-2xl font-semibold">Authentication Disabled</h1>
          <p className="text-sm text-gray-600">
            Clerk authentication is not configured. Please set up your Clerk keys to enable authentication.
          </p>
          <a 
            href="/admin/dashboard" 
            className="block w-full rounded bg-black text-white px-4 py-2 text-sm text-center"
          >
            Continue to Dashboard
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <SignIn />
    </main>
  );
}

