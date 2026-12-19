import axios from "axios";
import { useState } from "react";
import { apiUrl } from "../config/api";
import Input from "../ui/Input";
import Button from "../ui/Button";
import PasswordStrength from "./PasswordStrength";
import { passwordPolicyIssue } from "../lib/passwordPolicy";

function Register({ onRegistered }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const normalizedMobile = mobile.trim().replace(/[ ()-]/g, "");
    if (!/^\+?[0-9]{7,15}$/.test(normalizedMobile)) {
      setError("Enter a valid mobile number with 7 to 15 digits.");
      return;
    }
    const issue = passwordPolicyIssue(password);
    if (issue) {
      setError(issue);
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(apiUrl("user/create"), {
        first_name: firstName,
        last_name: lastName,
        email,
        mobile: normalizedMobile,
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
        id="signup-mobile"
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
        maxLength={40}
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
        aria-describedby="signup-password-strength"
        required
      />
      <PasswordStrength id="signup-password-strength" password={password} />
      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>
    </form>
  );
}

export default Register;
