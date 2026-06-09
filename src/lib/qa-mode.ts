export function isQaBypassClerk(): boolean {
  return process.env.QA_BYPASS_CLERK === "true";
}

export function isPlaceholderClerkKey(key: string | undefined): boolean {
  if (!key) return true;
  return (
    key.includes("abcdef") ||
    key === "pk_test_12345" ||
    key.length < 30
  );
}

export function shouldBypassClerk(): boolean {
  return (
    isQaBypassClerk() ||
    isPlaceholderClerkKey(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
  );
}
