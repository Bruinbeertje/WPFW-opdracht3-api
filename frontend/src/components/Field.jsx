import styles from "./Field.module.css";

export default function Field({ label, name, value, onChange, error, type = "text" }) {
  const errorId = name + "-error";

  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>

      {type === "textarea" ? (
        <textarea id={name} name={name} value={value} onChange={onChange} rows="5" aria-invalid={!!error} aria-describedby={errorId} />
      ) : (
        <input id={name} name={name} value={value} onChange={onChange} type={type} aria-invalid={!!error} aria-describedby={errorId} />
      )}

      <span id={errorId} className={styles.error}>{error}</span>
    </div>
  );
}
