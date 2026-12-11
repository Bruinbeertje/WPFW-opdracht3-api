import { useEffect, useState } from "react";
import { createBlogPost, deleteBlogPost, getBlogPosts, updateBlogPost } from "../api/blogposts";
import { useAuth } from "../auth/AuthContext";
import BlogPostCard from "../components/BlogPostCard";
import BlogPostForm from "../components/BlogPostForm";
import StatusMessage from "../components/StatusMessage";

export default function BlogPostsPage() {
  const { canEdit } = useAuth();
  const [blogPosts, setBlogPosts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [reload, setReload] = useState(0); // ophogen = lijst opnieuw ophalen
  const [editing, setEditing] = useState(null); // null = dicht, {} = nieuw, blogPost = wijzigen
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await getBlogPosts();
        if (ignore) return;
        setBlogPosts(data);
        setStatus(data.length === 0 ? "empty" : "success");
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    load();
    return () => { ignore = true; };
  }, [reload]);

  function openForm(blogPost) {
    setMessage(null);
    setEditing(blogPost);
  }

  async function handleSave(values) {
    if (editing.id) {
      await updateBlogPost(editing.id, values);
    } else {
      await createBlogPost(values);
    }
    setMessage({ status: "success", text: "Blogpost opgeslagen." });
    setReload(reload + 1);
  }

  async function handleDelete(blogPost) {
    if (!window.confirm(`Weet je zeker dat je "${blogPost.title}" wilt verwijderen?`)) return;

    try {
      await deleteBlogPost(blogPost.id);
      setMessage({ status: "success", text: "Blogpost verwijderd." });
      setReload(reload + 1);
    } catch (error) {
      setMessage({ status: "error", text: error.message });
    }
  }

  return (
    <>
      <h1>Blog</h1>
      {message && <StatusMessage status={message.status} text={message.text} />}
      {canEdit && <p><button onClick={() => openForm({})}>Nieuwe blogpost</button></p>}

      {status !== "success" && <StatusMessage status={status} />}
      {status === "success" && blogPosts.map((blogPost) => (
        <BlogPostCard key={blogPost.id} blogPost={blogPost} canEdit={canEdit} onEdit={openForm} onDelete={handleDelete} />
      ))}

      {editing && <BlogPostForm blogPost={editing} onSave={handleSave} onClose={() => setEditing(null)} />}
    </>
  );
}
