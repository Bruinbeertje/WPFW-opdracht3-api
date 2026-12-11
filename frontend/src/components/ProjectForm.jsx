import { useEffect, useRef, useState } from "react";
import Field from "./Field";
import StatusMessage from "./StatusMessage";
import styles from "./Form.module.css";

function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "Vul een titel in.";
  if (!values.description.trim()) errors.description = "Vul een beschrijving in.";
  if (!values.category.trim()) errors.category = "Vul een categorie in.";
  if (!values.date) errors.date = "Kies een datum.";
  if (values.gitHubUrl && !/^https?:\/\//.test(values.gitHubUrl)) {
    errors.gitHubUrl = "De link moet beginnen met http:// of https://.";
  }
  return errors;
}

export default function ProjectForm({ project, onSave, onClose }) {
  const dialogRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [values, setValues] = useState({
    title: project.title ?? "",
    description: project.description ?? "",
    category: project.category ?? "",
    gitHubUrl: project.gitHubUrl ?? "",
    date: project.date?.slice(0, 10) ?? "", // "2026-12-10T00:00:00" wordt "2026-12-10"
  });

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    const newValues = { ...values, [name]: value };
    setValues(newValues);
    setErrors({ ...errors, [name]: validate(newValues)[name] });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const foundErrors = validate(values);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    try {
      await onSave({ ...values, gitHubUrl: values.gitHubUrl || null });
      dialogRef.current.close();
    } catch (error) {
      setErrors({ ...error.fieldErrors, form: error.message });
    }
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} className={styles.dialog} aria-labelledby="form-title">
      <form onSubmit={handleSubmit}>
        <h2 id="form-title">{project.id ? "Project wijzigen" : "Nieuw project"}</h2>
        {errors.form && <StatusMessage status="error" text={errors.form} />}

        <Field label="Titel" name="title" value={values.title} onChange={handleChange} error={errors.title} />
        <Field label="Beschrijving" name="description" type="textarea" value={values.description} onChange={handleChange} error={errors.description} />
        <Field label="Categorie" name="category" value={values.category} onChange={handleChange} error={errors.category} />
        <Field label="GitHub-link (niet verplicht)" name="gitHubUrl" value={values.gitHubUrl} onChange={handleChange} error={errors.gitHubUrl} />
        <Field label="Datum" name="date" type="date" value={values.date} onChange={handleChange} error={errors.date} />

        <button type="submit">Opslaan</button>{" "}
        <button type="button" onClick={() => dialogRef.current.close()}>Annuleren</button>
      </form>
    </dialog>
  );
}
