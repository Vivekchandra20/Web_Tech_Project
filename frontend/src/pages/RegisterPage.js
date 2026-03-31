import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    password: "",
    role: "seller"
  });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await register(formState);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    }
  };

  return (
    <section className="page narrow">
      <h1>Create an account</h1>
      <p className="muted">Register as a seller or a customer.</p>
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
        <label htmlFor="name">Name</label>
        <input
          id="name"
          value={formState.name}
          onChange={(event) => setFormState({ ...formState, name: event.target.value })}
          required
        />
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
          minLength="6"
          value={formState.password}
          onChange={(event) => setFormState({ ...formState, password: event.target.value })}
          required
        />
        {error && <div className="error-banner">{error}</div>}
        <button type="submit" className="primary-button">Create account</button>
      </form>
    </section>
  );
};

export default RegisterPage;
