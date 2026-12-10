import { apiRequest } from "./client";

export function getBlogPosts() {
  return apiRequest("/blogposts");
}

export function getBlogPost(id) {
  return apiRequest("/blogposts/" + id);
}

export function createBlogPost(blogPost) {
  return apiRequest("/blogposts", "POST", blogPost);
}

export function updateBlogPost(id, blogPost) {
  return apiRequest("/blogposts/" + id, "PUT", blogPost);
}

export function deleteBlogPost(id) {
  return apiRequest("/blogposts/" + id, "DELETE");
}
