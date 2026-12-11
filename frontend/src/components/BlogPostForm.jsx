import { useEffect, useRef, useState } from "react";
import Field from "./Field";
import StatusMessage from "./StatusMessage";
import styles from "./Form.module.css";

function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "Vul een titel in.";
  if (!values.content.trim()) errors.content = "Vul een tekst in.";
  if (!values.date) errors.date = "Kies een datum.";
  return errors;
}

export default function BlogPostForm({ blogPost, onSave, onClose }) {
  const dialogRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [values, setValues] = useState({
    title: blogPost.title ?? "",
    content: blogPost.content ?? "",
    date: blogPost.date?.slice(0, 10) ?? "", // "2026-12-10T00:00:00" wordt "2026-12-10"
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
      await onSave(values);
      dialogRef.current.close();
    } catch (error) {
      setErrors({ ...error.fieldErrors, form: error.message });
    }
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} className={styles.dialog} aria-labelledby="form-title">
      <form onSubmit={handleSubmit}>
        <h2 id="form-title">{blogPost.id ? "Blogpost wijzigen" : "Nieuwe blogpost"}</h2>
        {errors.form && <StatusMessage status="error" text={errors.form} />}

        <Field label="Titel" name="title" value={values.title} onChange={handleChange} error={errors.title} />
        <Field label="Tekst" name="content" type="textarea" value={values.content} onChange={handleChange} error={errors.content} />
        <Field label="Datum" name="date" type="date" value={values.date} onChange={handleChange} error={errors.date} />

        <button type="submit">Opslaan</button>{" "}
        <button type="button" onClick={() => dialogRef.current.close()}>Annuleren</button>
      </form>
    </dialog>
  );
}
