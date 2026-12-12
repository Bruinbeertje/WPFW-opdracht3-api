import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";
import StatusMessage from "./StatusMessage";
import styles from "./Layout.module.css";

export default function Layout() {
  const { user, logout } = useAuth();
  const [error, setError] = useState("");

  async function handleLogout() {
    try {
      await logout();
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <nav className={styles.nav} aria-label="Hoofdmenu">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/projects">Projecten</NavLink>
          <NavLink to="/blogposts">Blog</NavLink>
        </nav>

        {user && (
          <div className={styles.nav}>
            <span>Ingelogd als {user.email} ({user.roles.join(", ")})</span>
            <button onClick={handleLogout}>Uitloggen</button>
          </div>
        )}
        {user === null && (
          <div className={styles.nav}>
            <Link to="/login">Inloggen</Link>
            <Link to="/register">Registreren</Link>
          </div>
        )}
      </header>

      <main className={styles.main}>
        {error && <StatusMessage status="error" text={error} />}
        <Outlet />
      </main>

      <footer className={styles.footer}>Portfolio van Boran Narci - VERSIE 2</footer>
    </div>
  );
}
