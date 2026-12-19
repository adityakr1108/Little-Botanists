import { resetPasswordScore } from "../lib/passwordPolicy";

const strengthLabels = ["", "Weak", "Moderate", "Strong"];

export default function PasswordStrength({ id, password }) {
  const strength = resetPasswordScore(password);
  return (
    <p id={id} className="botany-auth-message" aria-live="polite">
      {strength ? "Password strength · " + strengthLabels[strength] : "Use 8 to 16 characters."}
    </p>
  );
}
