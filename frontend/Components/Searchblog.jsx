import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import Displayblogs from "./Displayblogs";

function Searchblog() {
  const [searchparams] = useSearchParams();
  const [blogs, setblogs] = useState([]);
  const [loading, setloading] = useState(true);
  const [error, seterror] = useState("");
  const { tag } = useParams();

  const q = searchparams.get("q");
  const query = tag
    ? { tag: tag.toLowerCase().replaceAll(" ", "-") }
    : { searchquery: q };
  // console.log(query);

  useEffect(() => {
    async function fetchsearchblogs() {
      try {
        setloading(true);
        seterror("");
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/Search-blogs`,
          {
            params: query,
          },
        );
        setblogs(res.data.blogs);
      } catch (err) {
        setblogs([]);
        seterror(err.response?.data?.message || "Something went wrong");
      } finally {
        setloading(false);
      }
    }

    if (tag || q) {
      fetchsearchblogs();
    } else {
      setblogs([]);
      setloading(false);
    }
  }, [tag, q]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 sm:px-8 py-10">
      <div className="max-w-6xl mx-auto">
        <p className="text-sm text-cyan-400 font-medium mb-2">EXPLORE BLOGS</p>

        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Search results for{" "}
          <span className="text-cyan-400">{tag ? tag : q}</span>
        </h1>

        <p className="text-zinc-400 text-sm mb-8">
          Discover articles and stories related to your search.
        </p>

        {loading ? (
          <div className="text-center py-24 text-zinc-400">
            Searching blogs...
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <p className="text-zinc-300 text-lg">{error}</p>
            <p className="text-zinc-500 text-sm mt-2">
              Try searching with different keywords.
            </p>
          </div>
        ) : (
          <Displayblogs blogs={blogs} />
        )}
      </div>
    </div>
  );
}

export default Searchblog;
