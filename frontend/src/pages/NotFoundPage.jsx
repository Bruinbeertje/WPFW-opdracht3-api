import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <>
      <h1>Pagina niet gevonden</h1>
      <p>Deze pagina bestaat niet. <Link to="/">Ga naar home</Link></p>
    </>
  );
}
