import { Link } from "react-router";
import styles from "./Card.module.css";

export default function BlogPostCard({ blogPost, canEdit, onEdit, onDelete }) {
  return (
    <article className={styles.card}>
      <h2><Link to={"/blogposts/" + blogPost.id}>{blogPost.title}</Link></h2>
      <p>{new Date(blogPost.date).toLocaleDateString("nl-NL")}</p>

      {canEdit && (
        <div className={styles.buttons}>
          <button onClick={() => onEdit(blogPost)} aria-label={"Wijzig " + blogPost.title}>Wijzigen</button>
          <button onClick={() => onDelete(blogPost)} aria-label={"Verwijder " + blogPost.title}>Verwijderen</button>
        </div>
      )}
    </article>
  );
}
