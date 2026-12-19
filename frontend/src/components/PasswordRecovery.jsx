import axios from "axios";
import { useState } from "react";
import { apiUrl } from "../config/api";
import Button from "../ui/Button";
import Input from "../ui/Input";

export default function PasswordRecovery({ token, onBack, onComplete }) {
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (working) return;
    setError("");
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (token && password !== fields.get("confirmPassword")) {
      setError("The passwords do not match.");
      return;
    }
    if (token && new TextEncoder().encode(password).length > 72) {
      setError("This password is too long. Use fewer characters.");
      return;
    }

    setWorking(true);
    try {
      const action = token ? "complete" : "request";
      const body = token ? { token, password } : { email: fields.get("email") };
      const { data } = await axios.post(apiUrl("user/password-reset/" + action), body);
      if (token) onComplete(data.detail);
      else setMessage(data.detail);
    } catch (reason) {
      const detail = reason.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Could not reset your password. Please try again.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <form className="botany-auth-form" onSubmit={submit}>
      {message && <p className="botany-auth-message" role="status">{message}</p>}
      {error && <p className="botany-auth-message" role="alert">{error}</p>}
      {!message && (
        <>
          {token ? (
            <>
              <Input id="reset-password" label="New password" name="password" type="password" minLength={15} maxLength={72}
                autoComplete="new-password" required />
              <Input id="reset-confirm-password" label="Confirm new password" name="confirmPassword" type="password" minLength={15} maxLength={72}
                autoComplete="new-password" required />
            </>
          ) : <Input id="reset-email" label="Email" name="email" type="email" maxLength={254} autoComplete="email" required />}
          <Button type="submit" loading={working}>{token ? "Change password" : "Send reset link"}</Button>
        </>
      )}
      <Button variant="quiet" onClick={onBack}>Back to sign in</Button>
    </form>
  );
}
