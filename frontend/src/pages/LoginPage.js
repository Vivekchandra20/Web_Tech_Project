import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formState, setFormState] = useState({ email: "", password: "", role: "customer" });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(formState);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    }
  };

  return (
    <section className="page narrow">
      <h1>Login</h1>
      <p className="muted">Choose your role and access your account.</p>
      <form className="card form" onSubmit={handleSubmit}>
        <label htmlFor="role">Role</label>
        <select
          id="role"
          value={formState.role}
          onChange={(event) => setFormState({ ...formState, role: event.target.value })}
        >
          <option value="seller">Seller</option>
          <option value="customer">Customer</option>
        </select>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={formState.email}
          onChange={(event) => setFormState({ ...formState, email: event.target.value })}
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={formState.password}
          onChange={(event) => setFormState({ ...formState, password: event.target.value })}
          required
        />
        {error && <div className="error-banner">{error}</div>}
        <button type="submit" className="primary-button">Log in</button>
      </form>
    </section>
  );
};

export default LoginPage;
