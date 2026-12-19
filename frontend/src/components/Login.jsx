import axios from "axios";
import { useState } from "react";
import { useAuth } from "../ui/AuthProvider";
import { apiUrl } from "../config/api";
import Input from "../ui/Input";
import Button from "../ui/Button";

function Login({ initialEmail = "", onRecover }) {
  const [username, setUsername] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setAuthToken } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("username", username);
      params.append("password", password);
      const {
        data: { access_token },
      } = await axios.post(apiUrl("user/token"), params);
      setAuthToken(access_token);
      localStorage.setItem("token", access_token);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((d) => d.msg ?? d).join(" ")
            : "Login failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="botany-auth-form" onSubmit={handleSubmit}>
      {initialEmail && !error && <p className="botany-auth-message" role="status">Account created. Sign in to get started.</p>}
      {error && (
        <div
          role="alert"
          className="botany-auth-message"
        >
          {error}
        </div>
      )}
      <Input
        id="username"
        label="Email"
        type="email"
        placeholder="you@example.com"
        required
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
      />
      <Input
        id="password"
        label="Password"
        type="password"
        placeholder="Enter password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
      />
      {onRecover && <button type="button" className="botany-auth-recover" onClick={onRecover}>Forgot password?</button>}
      <Button type="submit" className="w-full" loading={loading}>
        Sign in
      </Button>
    </form>
  );
}

export default Login;
