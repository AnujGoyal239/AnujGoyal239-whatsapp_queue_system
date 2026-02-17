export function isClerkEnabled() {
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const sk = process.env.CLERK_SECRET_KEY;

  if (!pk || !sk) return false;
  // Treat placeholder values as "not configured"
  if (pk.includes("pk_...") || sk.includes("sk_...")) return false;
  return true;
}

