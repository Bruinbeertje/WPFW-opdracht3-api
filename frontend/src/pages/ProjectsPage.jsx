import { useEffect, useState } from "react";
import { createProject, deleteProject, getProjects, updateProject } from "../api/projects";
import { useAuth } from "../auth/AuthContext";
import ProjectCard from "../components/ProjectCard";
import ProjectForm from "../components/ProjectForm";
import StatusMessage from "../components/StatusMessage";

export default function ProjectsPage() {
  const { canEdit } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [reload, setReload] = useState(0); // ophogen = lijst opnieuw ophalen
  const [editing, setEditing] = useState(null); // null = dicht, {} = nieuw, project = wijzigen
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await getProjects();
        if (ignore) return;
        setProjects(data);
        setStatus(data.length === 0 ? "empty" : "success");
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    load();
    return () => { ignore = true; };
  }, [reload]);

  function openForm(project) {
    setMessage(null);
    setEditing(project);
  }

  async function handleSave(values) {
    if (editing.id) {
      await updateProject(editing.id, values);
    } else {
      await createProject(values);
    }
    setMessage({ status: "success", text: "Project opgeslagen." });
    setReload(reload + 1);
  }

  async function handleDelete(project) {
    if (!window.confirm(`Weet je zeker dat je "${project.title}" wilt verwijderen?`)) return;

    try {
      await deleteProject(project.id);
      setMessage({ status: "success", text: "Project verwijderd." });
      setReload(reload + 1);
    } catch (error) {
      setMessage({ status: "error", text: error.message });
    }
  }

  return (
    <>
      <h1>Projecten</h1>
      {message && <StatusMessage status={message.status} text={message.text} />}
      {canEdit && <p><button onClick={() => openForm({})}>Nieuw project</button></p>}

      {status !== "success" && <StatusMessage status={status} />}
      {status === "success" && projects.map((project) => (
        <ProjectCard key={project.id} project={project} canEdit={canEdit} onEdit={openForm} onDelete={handleDelete} />
      ))}

      {editing && <ProjectForm project={editing} onSave={handleSave} onClose={() => setEditing(null)} />}
    </>
  );
}
