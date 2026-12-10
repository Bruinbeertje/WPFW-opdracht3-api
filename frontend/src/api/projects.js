import { apiRequest } from "./client";

export function getProjects() {
  return apiRequest("/projects");
}

export function getProject(id) {
  return apiRequest("/projects/" + id);
}

export function createProject(project) {
  return apiRequest("/projects", "POST", project);
}

export function updateProject(id, project) {
  return apiRequest("/projects/" + id, "PUT", project);
}

export function deleteProject(id) {
  return apiRequest("/projects/" + id, "DELETE");
}
