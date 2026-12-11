import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import Field from "../components/Field";
import StatusMessage from "../components/StatusMessage";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.email || !values.password) {
      setError("Vul je e-mailadres en wachtwoord in.");
      return;
    }

    try {
      await login(values.email, values.password);
      navigate("/projects");
    } catch (error) {
      setError(error.status === 401 ? "Je e-mailadres of wachtwoord klopt niet." : error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Inloggen</h1>
      {error && <StatusMessage status="error" text={error} />}

      <Field label="E-mailadres" name="email" type="email" value={values.email} onChange={handleChange} />
      <Field label="Wachtwoord" name="password" type="password" value={values.password} onChange={handleChange} />
      <button type="submit">Inloggen</button>

      <p>Nog geen account? <Link to="/register">Registreren</Link></p>
    </form>
  );
}
