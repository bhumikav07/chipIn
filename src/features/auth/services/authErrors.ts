export function getAuthErrorMessage(error: unknown): string {
  const message =
    error instanceof Error ? error.message.toLowerCase() : "";

  if (
    message.includes("invalid login credentials") ||
    message.includes("invalid email or password")
  ) {
    return "The email or password you entered is incorrect.";
  }

  if (message.includes("email not confirmed")) {
    return "Please verify your email address before signing in.";
  }

  if (
    message.includes("password should be at least") ||
    message.includes("weak_password")
  ) {
    return "Your password does not meet the security requirements.";
  }

  if (
    message.includes("user already registered") ||
    message.includes("already registered")
  ) {
    return "Unable to complete registration. Please try again.";
  }

  if (
    message.includes("expired") ||
    message.includes("invalid token") ||
    message.includes("otp_expired")
  ) {
    return "This link has expired or is invalid. Please request a new one.";
  }

  if (
    message.includes("rate limit") ||
    message.includes("too many requests")
  ) {
    return "Too many attempts. Please wait a while and try again.";
  }

  if (
    message.includes("network") ||
    message.includes("failed to fetch")
  ) {
    return "Unable to connect. Check your internet connection and try again.";
  }

  return "Something went wrong. Please try again.";
}
