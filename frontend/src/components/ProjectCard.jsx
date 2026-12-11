import { Link } from "react-router";
import styles from "./Card.module.css";

export default function ProjectCard({ project, canEdit, onEdit, onDelete }) {
  return (
    <article className={styles.card}>
      <h2><Link to={"/projects/" + project.id}>{project.title}</Link></h2>
      <p>{project.category}</p>

      {canEdit && (
        <div className={styles.buttons}>
          <button onClick={() => onEdit(project)} aria-label={"Wijzig " + project.title}>Wijzigen</button>
          <button onClick={() => onDelete(project)} aria-label={"Verwijder " + project.title}>Verwijderen</button>
        </div>
      )}
    </article>
  );
}
