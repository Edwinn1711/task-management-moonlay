/** The message for an email address that can't be right, or undefined when it can. */
export function emailError(email: string): string | undefined {
  if (!email) return "Enter your email address.";
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter an email like name@example.com.";
}
