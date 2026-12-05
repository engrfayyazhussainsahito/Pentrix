// A small sample of extremely common passwords (lowercased). Real deployments should check
// against a much larger breach-derived list (e.g. "Have I Been Pwned" Pwned Passwords), but this
// is enough to demonstrate the idea and catch the textbook-weak examples used in this chapter.
export const COMMON_PASSWORDS = new Set([
  "password", "123456", "123456789", "qwerty", "12345678", "111111", "1234567",
  "sunshine", "iloveyou", "admin", "welcome", "monkey", "login", "abc123",
  "letmein", "dragon", "football", "baseball", "trustno1", "princess",
  "qwertyuiop", "123123", "password1", "welcome1", "p@ssw0rd", "changeme",
  "summer2024", "autumn2024", "winter2024", "spring2024",
]);
