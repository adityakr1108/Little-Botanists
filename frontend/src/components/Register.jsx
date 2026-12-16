import axios from "axios";
import { useState } from "react";
import { apiUrl } from "../config/api";
import Input from "../ui/Input";
import Button from "../ui/Button";

function Register({ onRegistered }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(apiUrl("user/create"), {
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        confirm_password: password,
      });
      if (res.status === 201) {
        onRegistered(email);
      }
    } catch (err) {
      const msg =
        err.response?.data?.detail ?? err.message ?? "Registration failed.";
      setError(Array.isArray(msg) ? msg.map((item) => item.msg ?? String(item)).join(" ") : msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="botany-auth-form" onSubmit={handleSubmit}>
      {error && (
        <div
          role="alert"
          className="botany-auth-message"
        >
          {error}
        </div>
      )}
      <div className="botany-auth-names">
        <Input
          id="firstName"
          label="First name"
          placeholder="First name"
          autoComplete="given-name"
          required
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <Input
          id="lastName"
          label="Last name (optional)"
          placeholder="Last name"
          autoComplete="family-name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
      </div>
      <Input
        id="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />
      <Input
        id="password"
        label="Password"
        type="password"
        placeholder="Choose a password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        required
      />
      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>
    </form>
  );
}

export default Register;
