import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogPost } from "../api/blogposts";
import StatusMessage from "../components/StatusMessage";

export default function BlogPostPage() {
  const { id } = useParams();
  const [blogPost, setBlogPost] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let ignore = false;

    async function load() {
      setStatus("loading");
      try {
        const data = await getBlogPost(id);
        if (ignore) return;
        setBlogPost(data);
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
      <Link to="/blogposts">Terug naar blog</Link>

      {status !== "success" && <StatusMessage status={status} />}
      {status === "success" && (
        <article>
          <h1>{blogPost.title}</h1>
          <p>{new Date(blogPost.date).toLocaleDateString("nl-NL")}</p>
          <p className="text">{blogPost.content}</p>
        </article>
      )}
    </>
  );
}
