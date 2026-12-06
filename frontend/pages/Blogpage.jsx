import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import Comment from "../Components/comment";
import {
  addselectedblog,
  chnagelikes,
  removeselectedblog,
} from "../src/redux/blogslice";
import { toast } from "react-hot-toast";
import { setisopen } from "../src/redux/commentslice";
import { formatdate } from "../src/redux/formatdate";

function Blogpage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [isliked, setisliked] = useState(false);

  const { token, email, id: userid } = useSelector((slice) => slice.user);
  const { likes, createdby, comments, content, totalsaves } = useSelector(
    (slice) => slice.selectedblogslice,
  );
  const { isopen } = useSelector((slice) => slice.commentslice);
  const [blogdata, setblogdata] = useState(null);
  async function fetchblogbyid() {
    try {
      let {
        data: { Blog },
      } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/Blogs/${id}`);
      setblogdata(Blog);

      const liked = Blog.likes.some(
        (user) => user._id.toString() === userid?.toString(),
      );

      setisliked(liked);
      dispatch(addselectedblog(Blog));
    } catch (err) {
      console.log(err.response);
    }
  }

  async function handlelike(e) {
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/Blogs/likes/${blogdata._id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setisliked((prev) => !prev);
        dispatch(chnagelikes(userid));
        toast.success(res.data.message);
      } else {
        return toast.error("please sign in to like");
      }
    } catch (err) {
      toast.error(err.response.data.message);
    }
  }

  async function handlesaveblog() {
    // console.log(blogdata._id);
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/save-blog/${blogdata._id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        // setisliked((prev) => !prev);
        // dispatch(chnagelikes(userid));
        // console.log(res);
        toast.success(res.data.message);
      } else {
        return toast.error("please sign in to save");
      }
    } catch (err) {
      console.log(err.response);
      toast.error(err.response.data.message);
    }
  }

  async function handlefollowbtn(e) {
    // console.log(blogdata._id);
    e.preventDefault();
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/Follow/${blogdata.createdby._id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        // setisliked((prev) => !prev);
        // dispatch(chnagelikes(userid));
        // console.log(res);
        toast.success(res.data.message);
      } else {
        return toast.error("please sign in to follow");
      }
    } catch (err) {
      console.log(err.response);
      toast.error(err.response.data.message);
    }
  }

  useEffect(() => {
    fetchblogbyid();
    dispatch(setisopen(false));

    return () => {
      if (window.location.pathname == "/") {
        dispatch(removeselectedblog());
      }
    };
  }, [id, location.pathname]);

  return (
    <div className="min-h-screen  w-full bg-zinc-950 text-zinc-100 px-4 py-8 sm:px-8">
      {blogdata ? (
        <div className="mx-auto w-full max-w-4xl">
          {/* Blog Card */}
          <article className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-xl shadow-black/20">
            {/* Blog Image */}
            <div className="relative">
              <div className="w-full overflow-hidden  bg-zinc-950 max-h-120">
                <img
                  className="w-full max-h-120 object-contain rounded-xl block"
                  src={blogdata.image}
                  alt={blogdata.title}
                />
              </div>

              <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
            </div>

            <div className="p-5 sm:p-8">
              {/* Author Details */}

              <div className="mb-6 flex items-center gap-5">
                <Link to={`/@${blogdata.createdby.username}`}>
                  <div className="flex items-center gap-5">
                    <img
                      className="h-12 w-12 rounded-full border-2 border-cyan-400 bg-zinc-800"
                      src={`https://api.dicebear.com/10.x/toon-head/svg?backgroundColor=ede2ce&skinColor=d9bd94,c4a377,a8865a,8a6a43,e3cdb0&hairColor=3a2916,4a3018,5c4223,7d6038,a08256&clothesColor=8a6a3c,6d5031,a88b60,5a4227,3a2916&mouthVariant=angry,sad,smile&seed=${encodeURIComponent(
                        blogdata.createdby?.name || "user",
                      )}`}
                      alt="Author avatar"
                    />

                    <div className="min-w-0">
                      <p className="font-semibold capitalize hover:underline cursor-pointer text-zinc-100">
                        {blogdata.createdby?.name}
                      </p>

                      <p className="text-sm text-zinc-400">
                        {blogdata.createdAt
                          ? formatdate(blogdata.createdAt)
                          : ""}
                      </p>
                    </div>
                  </div>
                </Link>

                {blogdata.createdby.followers?.includes(userid) ? (
                  <p
                    onClick={(e) => handlefollowbtn(e)}
                    className="text-green-400 cursor-pointer hover:text-green-500/50"
                  >
                    Following
                  </p>
                ) : userid != createdby._id ? (
                  <button
                    onClick={(e) => handlefollowbtn(e)}
                    className="bg-green-400 ml-3 cursor-pointer text-black p-1 rounded-md hover:bg-green-300"
                  >
                    Follow
                  </button>
                ) : (
                  ""
                )}
                <div className="ml-auto">
                  {token && email == blogdata.createdby?.email && (
                    <Link to={"/edit/" + blogdata?.blogid}>
                      <button className="rounded-lg bg-green-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-green-400">
                        Edit
                      </button>
                    </Link>
                  )}
                </div>
              </div>

              {/* Title */}
              <h1 className="mb-5 wrap-break-word text-3xl font-bold capitalize leading-tight sm:text-5xl">
                {blogdata.title}
              </h1>

              {/* Blog Description */}
              <div className="whitespace-pre-wrap wrap-break-word text-base leading-8 text-zinc-300 sm:text-lg">
                {blogdata.description}
              </div>

              <div>
                {content.blocks.map((block) => {
                  if (block.type == "header") {
                    if (block.data.level == 2) {
                      return (
                        <h2
                          className="font-bold , my-4 text-2xl"
                          dangerouslySetInnerHTML={{ __html: block.data.text }}
                        ></h2>
                      );
                    } else if (block.data.level == 3) {
                      return (
                        <h3
                          className="font-bold my-4 text-3xl"
                          dangerouslySetInnerHTML={{ __html: block.data.text }}
                        ></h3>
                      );
                    } else if (block.data.level == 4) {
                      return (
                        <h4
                          className="font-bold my-4 text-4xl"
                          dangerouslySetInnerHTML={{ __html: block.data.text }}
                        ></h4>
                      );
                    }
                  } else if (block.type == "paragraph") {
                    return (
                      <p
                        className="my-4"
                        dangerouslySetInnerHTML={{ __html: block.data.text }}
                      ></p>
                    );
                  } else if (block.type == "image") {
                    return (
                      <div>
                        <img
                          className="my-4"
                          src={block.data.file.url}
                          alt=""
                        />
                        {console.log(block.data.caption)}
                        <p className="my-2 text-center">{block.data.caption}</p>
                      </div>
                    );
                  }
                })}
              </div>

              {/* Divider */}
              <div className="my-7 border-t border-zinc-800" />

              {/* Like and Comment Actions */}
              <div className="flex items-center gap-4 sm:gap-9">
                <button
                  onClick={handlelike}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-zinc-800"
                >
                  {isliked ? (
                    <i className="fi fi-ss-heart mt-1 text-2xl text-red-500" />
                  ) : (
                    <i className="fi fi-rs-heart mt-1 text-2xl text-zinc-300" />
                  )}

                  <span className="text-lg font-medium">
                    {likes?.length || 0}
                  </span>
                  <span className="text-sm text-zinc-400">Likes</span>
                </button>

                <button
                  onClick={() => dispatch(setisopen())}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-zinc-800"
                >
                  <i className="fi fi-sr-comment-dots mt-1 text-2xl text-cyan-400" />

                  <span className="text-lg font-medium">
                    {comments?.length || 0}
                  </span>
                  <span className="text-sm text-zinc-400">Comments</span>
                </button>

                <button onClick={handlesaveblog} className="cursor-pointer">
                  {totalsaves?.includes(userid) ? (
                    <i className="fi text-2xl fi-sr-bookmark"></i>
                  ) : (
                    <i className="fi text-2xl fi-rr-bookmark"></i>
                  )}
                </button>
              </div>
            </div>
          </article>

          {/* Comment Sidebar */}
          {isopen && <Comment />}
        </div>
      ) : (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-700 border-t-cyan-400" />
          <h1 className="text-lg text-zinc-400">Loading blog...</h1>
        </div>
      )}
    </div>
  );
}

export default Blogpage;
