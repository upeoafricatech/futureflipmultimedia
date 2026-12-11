export type PasswordStrength = "weak" | "fair" | "good" | "strong";

export type PasswordCheck = {
  score: number;
  strength: PasswordStrength;
  label: string;
  checks: {
    length: boolean;
    lower: boolean;
    upper: boolean;
    number: boolean;
    symbol: boolean;
  };
};

export function checkPassword(password: string): PasswordCheck {
  const checks = {
    length: password.length >= 10,
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  // Length is required before a password can read as good or strong.
  let strength: PasswordStrength;
  if (!checks.length || score <= 2) {
    strength = "weak";
  } else if (score === 3) {
    strength = "fair";
  } else if (score === 4) {
    strength = "good";
  } else {
    strength = "strong";
  }

  const label =
    strength === "weak"
      ? "Weak"
      : strength === "fair"
        ? "Fair"
        : strength === "good"
          ? "Good"
          : "Strong";

  return { score, strength, label, checks };
}

export function isPasswordAcceptable(password: string) {
  const result = checkPassword(password);
  return result.score >= 4 && result.checks.length;
}
