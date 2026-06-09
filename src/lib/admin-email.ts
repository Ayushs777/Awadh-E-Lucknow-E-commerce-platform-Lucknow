export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "ayushchaudhary7652@gmail.com";

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}
