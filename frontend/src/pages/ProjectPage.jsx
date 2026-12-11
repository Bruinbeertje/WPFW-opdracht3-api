import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects";
import StatusMessage from "../components/StatusMessage";

export default function ProjectPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let ignore = false;

    async function load() {
      setStatus("loading");
      try {
        const data = await getProject(id);
        if (ignore) return;
        setProject(data);
        setStatus("success");
      } catch (error) {
        if (!ignore) setStatus(error.status === 404 ? "notfound" : "error");
      }
    }

    load();
    return () => { ignore = true; };
  }, [id]);

  return (
    <>
      <Link to="/projects">Terug naar projecten</Link>

      {status !== "success" && <StatusMessage status={status} />}
      {status === "success" && (
        <article>
          <h1>{project.title}</h1>
          <p>{project.category}, {new Date(project.date).toLocaleDateString("nl-NL")}</p>
          <p className="text">{project.description}</p>
          {project.gitHubUrl && <a href={project.gitHubUrl}>Bekijk op GitHub</a>}
        </article>
      )}
    </>
  );
}
