import React from "react";
import { Link } from "react-router-dom";

function Displayblogs({ blogs }) {
  if (!blogs || blogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-5xl mb-5">🔎</div>

        <h2 className="text-xl font-semibold text-zinc-200">
          No blogs found
        </h2>

        <p className="text-zinc-500 text-sm mt-2 max-w-sm">
          We couldn't find any blogs matching your search.
          Try different keywords or a more general search.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <h2 className="text-lg font-semibold">
          Articles
          <span className="text-cyan-400 ml-2">
            ({blogs.length})
          </span>
        </h2>

        <p className="text-xs text-zinc-500">
          Search results
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {blogs.map((blog) => (
          <Link
            to={`/blog/${blog.blogid}`}
            key={blog._id}
            className="group flex flex-col sm:flex-row gap-5 p-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-cyan-500/40 transition-all duration-300"
          >
            {/* Blog Image */}
            <div className="w-full sm:w-64 h-48 sm:h-44 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
              {blog.image ? (
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-600">
                  No Image
                </div>
              )}
            </div>

            {/* Blog Details */}
            <div className="flex flex-col flex-1 min-w-0 py-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>

                <span className="text-xs text-cyan-400 font-medium">
                  BLOG ARTICLE
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors line-clamp-2">
                {blog.title}
              </h2>

              <p className="text-sm text-zinc-400 mt-3 leading-relaxed line-clamp-3">
                {blog.description}
              </p>

              <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-xs font-bold text-white">
                    {blog.createdby?.name?.charAt(0) || "U"}
                  </div>

                  <div>
                    <p className="text-xs text-zinc-200 font-medium">
                      {blog.createdby?.name || "Unknown Author"}
                    </p>

                    <p className="text-[11px] text-zinc-500">
                      {blog.createdAt
                        ? new Date(blog.createdAt).toLocaleDateString()
                        : "Recently published"}
                    </p>
                  </div>
                </div>

                <span className="text-sm text-cyan-400 font-medium group-hover:translate-x-1 transition-transform">
                  Read article →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Displayblogs;