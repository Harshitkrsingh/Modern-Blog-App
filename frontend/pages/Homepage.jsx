import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatdate } from "../src/redux/formatdate";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

function Homepage() {
  const [blogs, setblogs] = useState([]);
  const [page, setpage] = useState(1);
  const limit = 5;
  const [hasmore, sethasmore] = useState(true);
  const [loading, setloading] = useState(false);

  const { token, id: userid } = useSelector((slice) => slice.user);
  const params = { page: page, limit };

  async function fetchdata() {
    setloading(true);
    try {
      let res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/Blogs`, {
        params,
      });
      setblogs((prev) => [...prev, ...res.data.blogs]);
      sethasmore(res.data.hasmore);
      //console.log(res);
    } catch (error) {
      toast.error(err.response.data.message);
    } finally {
      setloading(false);
    }
  }
  // console.log(blogs);

  async function handlesaveblog(blogid) {
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/save-blog/${blogid}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        toast.success(res.data.message);
      } else {
        return toast.error("please sign in save");
      }
    } catch (err) {
      console.log(err.response);
      toast.error(err.response.data.message);
    }
  }

  useEffect(() => {
    fetchdata();
  }, [page]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-zinc-700 border-t-cyan-400 rounded-full animate-spin"></div>
      </div>
    );
  }
  return (
    <div className="w-full min-h-screen bg-zinc-950  mx-auto flex justify-center ">
      <div className="w-full px-3 md:w-[80%] lg:w-[70%] flex flex-col gap-6 md:gap-10 py-6 md:py-10">
        {/* FEATURED BLOG */}
        {blogs.length > 0 && (
          <Link to={"/blog/" + blogs[0].blogid}>
            <div className="flex flex-col md:flex-row bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
              <div className="w-full md:w-1/2 p-4 md:p-8 flex flex-col gap-4">
                {/* Author */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-zinc-800">
                    {
                      <img
                        className="rounded-full"
                        src={`${blogs[0].createdby.profilepic ? blogs[0].createdby.profilepic : `https://api.dicebear.com/10.x/toon-head/svg?beardProbability=0&rearHairProbability=0&&${blogs[0].createdby.name}`}`}
                        alt=""
                      />
                    }
                  </div>

                  <p className="text-zinc-400">{blogs[0].createdby.name}</p>
                </div>

                {/* Title */}
                <h1 className="font-bold text-xl md:text-2xl lg:text-4xl text-zinc-100">
                  {blogs[0].title}
                </h1>

                {/* Description */}
                <h4 className="font-light text-base md:text-xl text-zinc-400 line-clamp-3">
                  {blogs[0].description}
                </h4>

                {/* Info */}
                <div className="flex gap-4 text-sm text-zinc-400">
                  <p className="mt-1">{formatdate(blogs[0].createdAt)}</p>
                  <div className="flex gap-4">
                    <div className="flex gap-1">
                      <i className="fi fi-rs-heart mt-1 cursor-pointer text-xl"></i>
                      <p className="text-xl ">{blogs[0].likes.length}</p>
                    </div>
                    <div className="flex gap-3">
                      <i className="fi fi-sr-comment-dots mt-1 text-xl cursor-pointer"></i>
                      <p className="text-xl mt-px ">
                        {blogs[0].comments.length}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handlesaveblog(blogs[0]._id);
                      }}
                      className="cursor-pointer"
                    >
                      {blogs[0]?.totalsaves?.includes(userid) ? (
                        <i class="fi text-xl fi-sr-bookmark"></i>
                      ) : (
                        <i className="fi text-xl fi-rr-bookmark"></i>
                      )}
                    </button>
                  </div>
                </div>

                {/* Read More */}
                <button className="w-fit bg-cyan-500 hover:bg-cyan-600 text-zinc-950 font-semibold px-5 py-2 rounded-lg">
                  Read More
                </button>
              </div>

              {/* Image */}
              <div className="w-full md:w-1/2 h-56 md:h-auto">
                <img
                  className="w-full h-full object-cover"
                  src={blogs[0].image}
                  alt=""
                />
              </div>
            </div>
          </Link>
        )}

        {/* LATEST BLOGS */}
        <div>
          <h1 className="text-3xl font-bold text-zinc-100 mb-6">
            Latest Blogs
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {blogs.slice(1).map((blog) => (
              <Link to={"/blog/" + blog.blogid}>
                <div
                  key={blog._id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
                >
                  {/* Image */}
                  <img
                    className="w-full h-48 sm:h-52 md:h-48 object-cover"
                    src={blog.image}
                    alt=""
                  />

                  <div className="p-4 md:p-5 flex flex-col gap-3">
                    {/* Author */}
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-zinc-800">
                        {
                          <img
                            className="rounded-full"
                            src={`${blog.createdby.profilepic ? blog.createdby.profilepic : `https://api.dicebear.com/10.x/toon-head/svg?beardProbability=0&rearHairProbability=0&&${blog.createdby.name}`}`}
                            alt=""
                          />
                        }
                      </div>

                      <p className="text-zinc-400 text-sm md:text-base">
                        {blog.createdby.name}
                      </p>
                    </div>

                    {/* Title */}
                    <h1 className="font-bold text-lg md:text-xl text-zinc-100">
                      {blog.title}
                    </h1>

                    {/* Description */}
                    <p className="font-light text-zinc-400 line-clamp-2">
                      {blog.description}
                    </p>

                    {/* Info */}
                    <div className="flex gap-3 text-sm text-zinc-400">
                      <p className="mt-1">{formatdate(blog.createdAt)}</p>
                      <div className="flex gap-4">
                        <div className="flex gap-1">
                          <i className="fi fi-rs-heart mt-1 cursor-pointer text-xl"></i>
                          <p className="text-xl ">{blog.likes.length}</p>
                        </div>
                        <div className="flex gap-3">
                          <i className="fi fi-sr-comment-dots mt-1 text-xl cursor-pointer"></i>
                          <p className="text-xl mt-px ">
                            {blog.comments.length}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handlesaveblog(blog._id);
                          }}
                          className="cursor-pointer"
                        >
                          {blog?.totalsaves?.includes(userid) ? (
                            <i className="fi text-xl text-white fi-sr-bookmark"></i>
                          ) : (
                            <i className="fi text-xl fi-rr-bookmark"></i>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Read More */}
                    <button className="w-fit text-cyan-400 hover:text-cyan-300 font-medium">
                      Read More →
                    </button>
                    {/* {console.log(blog)} */}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {hasmore && (
            <button
              onClick={() => setpage((prev) => prev + 1)}
              className="mx-auto mt-10 flex items-center justify-center gap-3 rounded-full bg-linear-to-r from-cyan-500 to-blue-600 px-10 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/30 active:scale-95"
            >
              Load more blogs
            </button>
          )}
        </div>
      </div>

      <div className="text-white w-[20%] border-l border-gray-50 pl-10 hidden md:block ml-10 lg:w-[25%] xl:w-[20%]">
        <h1 className="text-xl font-semibold py-4">Recommended Topics</h1>
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            "react",
            "aesthetic",
            "nature",
            "nodejs",
            "lattest",
            "trending",
            "Blogs",
            "2026"
          ].map((tag, index) => {
            return (
              <Link to={`/tag/${tag}`}>
                <div
                  key={index}
                  className="px-3.5 cursor-pointer py-1.5 rounded-full flex gap-3 bg-blue-100 text-blue-700 hover:text-white hover:bg-blue-600 text-sm font-medium"
                >
                  #{tag}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Homepage;
