import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import Field from "../components/Field";
import StatusMessage from "../components/StatusMessage";

const IDENTITY_MESSAGES = {
  DuplicateUserName: "Er bestaat al een account met dit e-mailadres.",
  PasswordTooShort: "Je wachtwoord moet minimaal 6 tekens hebben.",
  PasswordRequiresUpper: "Je wachtwoord moet een hoofdletter hebben.",
  PasswordRequiresLower: "Je wachtwoord moet een kleine letter hebben.",
  PasswordRequiresDigit: "Je wachtwoord moet een cijfer hebben.",
  PasswordRequiresNonAlphanumeric: "Je wachtwoord moet een leesteken hebben.",
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState([]);

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.email || !values.password) {
      setErrors(["Vul je e-mailadres en wachtwoord in."]);
      return;
    }

    try {
      await register(values.email, values.password);
      navigate("/projects");
    } catch (error) {
      // Identity stuurt een lijst met fouten, andere fouten hebben één melding
      if (Array.isArray(error.body)) {
        setErrors(error.body.map((item) => IDENTITY_MESSAGES[item.code] ?? item.description));
      } else {
        setErrors([error.message]);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Registreren</h1>
      {errors.map((text) => <StatusMessage key={text} status="error" text={text} />)}

      <Field label="E-mailadres" name="email" type="email" value={values.email} onChange={handleChange} />
      <Field label="Wachtwoord" name="password" type="password" value={values.password} onChange={handleChange} />
      <button type="submit">Registreren</button>
    </form>
  );
}
