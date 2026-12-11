import styles from "./StatusMessage.module.css";

const TEXTS = {
  loading: "Laden...",
  empty: "Er is nog niets om te tonen.",
  error: "Er ging iets mis bij het ophalen. Probeer het later opnieuw.",
  notfound: "Dit item bestaat niet.",
};

export default function StatusMessage({ status, text }) {
  const isError = status === "error";

  return (
    <p role={isError ? "alert" : "status"} className={isError ? styles.error : styles.info}>
      {text ?? TEXTS[status]}
    </p>
  );
}
