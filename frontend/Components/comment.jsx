import { useDispatch, useSelector } from "react-redux";
import { setisopen } from "../src/redux/commentslice";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  changecomments,
  setcommentlikes,
  changereplies,
  setcommentupdates,
  setcommentdelete,
} from "../src/redux/blogslice";
import { formatdate } from "../src/redux/formatdate";

function Comment() {
  const dispatch = useDispatch();
  const [addcomment, setaddcomment] = useState("");
  const [activereply, setactivereply] = useState(null);
  const [threedot, setthreedot] = useState(null);
  const [currenteditcomment, setcurrenteditcomment] = useState(null);

  const {
    _id: blogid,
    comments,
    createdby: { _id: blogcreaterid },
  } = useSelector((slice) => slice.selectedblogslice);

  const { token, id: userid } = useSelector((slice) => slice.user);
  const user = useSelector((slice) => slice.user);

  async function handlecomment() {
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/Blogs/comments/${blogid}`,
          { commenttext: addcomment },
          {
            headers: {
              Authorization: `bearer ${token}`,
            },
          },
        );

        // console.log(res.data);
        dispatch(changecomments(res.data.newcomment));
        setaddcomment("");
        toast.success(res.data.message);
      } else {
        return toast.error("please sign in to comment");
      }
    } catch (err) {
      toast.error(err.res.data.message);
    }
  }

  return (
    <div className="bg-zinc-950 text-white fixed h-screen w-89 max-w-full drop-shadow-2xl overflow-y-auto top-0 right-0 border-l border-zinc-800 z-50">
      {/* Header */}
      <div className="sticky top-0 z-10 flex justify-between items-center px-5 py-4 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold tracking-wide">Comments</h2>
          <p className="text-xs text-zinc-400 mt-1">
            {comments.length} comments on this blog
          </p>
        </div>

        <button
          onClick={() => dispatch(setisopen(false))}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/30 transition-all duration-200"
          aria-label="Close comments"
        >
          <i className="fi fi-br-cross text-sm"></i>
        </button>
      </div>

      {/* Add Comment */}
      <div className="px-4 py-5 border-b border-zinc-800 bg-zinc-900/30">
        <textarea
          value={addcomment}
          onChange={(e) => setaddcomment(e.target.value)}
          placeholder="Share your thoughts..."
          className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900 p-4 h-28 text-sm text-white placeholder:text-zinc-500 shadow-lg shadow-black/20 focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all duration-200"
        />

        <div className="flex justify-between items-center mt-2 mb-3 px-1">
          <p className="text-xs text-zinc-500">Be respectful and kind ✨</p>
          <p className="text-xs text-zinc-500">
            {addcomment.length} characters
          </p>
        </div>

        <button
          onClick={handlecomment}
          disabled={!addcomment.trim()}
          className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-xl shadow-lg shadow-cyan-950/30 transition-all duration-200 active:scale-[0.98]"
        >
          <i className="fi fi-rr-paper-plane"></i>
          Add comment
        </button>
      </div>

      {/* Comments List */}
      <div className="px-4">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center text-center py-12 px-4">
            <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
              <i className="fi fi-rr-comment-alt text-2xl text-zinc-500"></i>
            </div>
            <p className="font-medium text-zinc-200">No comments yet</p>
            <p className="text-sm text-zinc-500 mt-1">
              Be the first to share your thoughts!
            </p>
          </div>
        ) : (
          <Displaycomments
            comments={comments}
            userid={userid}
            blogid={blogid}
            token={token}
            activereply={activereply}
            setactivereply={setactivereply}
            threedot={threedot}
            setthreedot={setthreedot}
            currenteditcomment={currenteditcomment}
            setcurrenteditcomment={setcurrenteditcomment}
            blogcreaterid={blogcreaterid}
          />
        )}
      </div>
    </div>
  );
}

function Displaycomments({
  comments,
  userid,
  blogid,
  token,
  setactivereply,
  activereply,
  threedot,
  setthreedot,
  currenteditcomment,
  setcurrenteditcomment,
  blogcreaterid,
}) {
  const dispatch = useDispatch();

  const [reply, setreply] = useState("");
  const [updatedcomment, setupdatedcomment] = useState("");

  async function handlecommentlike(commentid) {
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/Blogs/like-comments/${commentid}`,
          {},
          {
            headers: {
              Authorization: `bearer ${token}`,
            },
          },
        );
        dispatch(setcommentlikes({ commentid, userid }));
        toast.success(res.data.message);
      } else {
        toast.error("please sign in to like comment");
      }
    } catch (err) {
      // console.log(err)
      toast.error(err.res.data.message);
    }
  }

  function handleactivereply(commentid) {
    setactivereply(commentid == activereply ? null : commentid);
  }

  function handleactivethreedot(commentid) {
    setthreedot(commentid == threedot ? null : commentid);
  }

  async function handlereply(parentcommentid) {
    try {
      if (token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/Blogs/comment/${parentcommentid}/${blogid}`,
          { commenttext: reply },
          {
            headers: {
              Authorization: `bearer ${token}`,
            },
          },
        );
        setactivereply(null);
        dispatch(changereplies(res.data.newreply));
        setreply("");
        toast.success(res.data.message);
      } else {
        toast.error("please sign in to reply");
      }
    } catch (err) {
      console.log(err.message);
      toast.error(err.res.data.message);
    }
  }

  async function handlecommentupdate(commentid) {
    // console.log(commentid," updatedcomment : ", updatedcomment)
    try {
      let res = await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/Blogs/edit-comment/${commentid}`,
        { updatedcomment: updatedcomment },
        {
          headers: {
            Authorization: `bearer ${token}`,
          },
        },
      );
      dispatch(setcommentupdates(res.data.editedcomment));
      setupdatedcomment("");
      setcurrenteditcomment(null);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.res.data.message);
    }
  }

  async function handlecommentdelete(commentid) {
    // console.log(commentid," updatedcomment : ", updatedcomment)
    try {
      let res = await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/Blogs/comment/${commentid}`,
        {
          headers: {
            Authorization: `bearer ${token}`,
          },
        },
      );
      dispatch(setcommentdelete(commentid));
      setcurrenteditcomment(null);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.res.data.message);
    }
  }

  return comments.map((comment) => (
    <div
      key={comment._id}
      className="py-3 border-b border-zinc-800 last:border-b-0"
    >
      {currenteditcomment == comment._id ? (
        <div className="px-4 py-5 border-b border-zinc-800 bg-zinc-900/30">
          <textarea
            defaultValue={comment.commenttext}
            onChange={(e) => setupdatedcomment(e.target.value)}
            placeholder="Reply..."
            className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900 p-4 h-28 text-sm text-white placeholder:text-zinc-500 shadow-lg shadow-black/20 focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all duration-200"
          />
          <div className="flex gap-5">
            <button
              onClick={() => setcurrenteditcomment(null)}
              className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-xl shadow-lg shadow-cyan-950/30 transition-all duration-200 active:scale-[0.98]"
            >
              <i className="fi fi-rr-paper-plane"></i>
              Cancel
            </button>

            <button
              onClick={() => handlecommentupdate(comment._id)}
              disabled={!comment.commenttext.trim()}
              className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-xl shadow-lg shadow-cyan-950/30 transition-all duration-200 active:scale-[0.98]"
            >
              <i className="fi fi-rr-paper-plane"></i>
              Update
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-start gap-2">
            <div className="flex gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-full p-0.5 bg-linear-to-br from-cyan-400 to-blue-600">
                <img
                  className="w-full h-full rounded-full object-cover bg-zinc-900"
                  src={`https://api.dicebear.com/10.x/toon-head/svg?backgroundColor=ede2ce&skinColor=d9bd94,c4a377,a8865a,8a6a43,e3cdb0&hairColor=3a2916,4a3018,5c4223,7d6038,a08256&clothesColor=8a6a3c,6d5031,a88b60,5a4227,3a2916&mouthVariant=angry,sad,smile&seed=${encodeURIComponent(comment?.user?.name)}`}
                  alt={`${comment.user.name}'s avatar`}
                />
              </div>

              <div className="min-w-0">
                <p className="capitalize font-semibold text-sm text-zinc-100 truncate">
                  {comment.user.name}
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  {formatdate(comment.createdAt)}
                </p>
              </div>
            </div>

            {/* Three Dot Menu */}
            {userid == comment.user._id || userid == blogcreaterid ? (
              <div aria-label="Comment options" className="relative">
                <div
                  className={`absolute right-0 top-0 z-20 w-36 rounded-xl border border-zinc-700 bg-zinc-900 shadow-xl shadow-black/40 p-1.5 transition-all duration-200 origin-top-right ${
                    threedot == comment._id
                      ? "opacity-100 scale-100 translate-y-0 visible"
                      : "opacity-0 scale-95 -translate-y-2 invisible pointer-events-none"
                  }`}
                >
                  {/* Close Button */}
                  <div className="flex justify-end px-1">
                    <i
                      onClick={() => handleactivethreedot(comment._id)}
                      className="fi fi-br-cross text-xs text-zinc-500 hover:text-red-400 cursor-pointer transition-colors"
                    ></i>
                  </div>

                  {userid == comment.user._id ? (
                    <button
                      onClick={() => {
                        setcurrenteditcomment(comment._id);
                        setthreedot(null);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-zinc-800 transition-colors"
                    >
                      <i className="fi fi-rr-edit"></i>
                      Edit
                    </button>
                  ) : (
                    ""
                  )}

                  <button
                    onClick={() => {
                      handlecommentdelete(comment._id);
                      setthreedot(null);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <i className="fi fi-rr-trash"></i>
                    Delete
                  </button>
                </div>

                <i
                  onClick={() => handleactivethreedot(comment._id)}
                  className={`fi fi-br-menu-dots w-8 h-8 shrink-0 flex items-center justify-center rounded-full cursor-pointer transition-all duration-200 ${
                    threedot == comment._id
                      ? "rotate-90 bg-zinc-800 text-white"
                      : "text-zinc-500 hover:text-white hover:bg-zinc-800"
                  }`}
                ></i>
              </div>
            ) : (
              ""
            )}
          </div>
          {/* Comment Text */}
          <p className="text-sm text-zinc-300 leading-6 mt-3 ml-13 whitespace-pre-wrap wrap-break-word">
            {comment.commenttext}
          </p>
          {/* Like Section */}
          <div className="flex items-center gap-2 mt-3 ml-12.5 justify-between">
            <div className=" flex gap-4 mb-2">
              <div className="flex items-center gap-2 ">
                {comment.likes.includes(userid) ? (
                  <i
                    onClick={() => handlecommentlike(comment._id)}
                    className="fi fi-ss-heart text-red-500 cursor-pointer text-base hover:scale-125 transition-transform"
                  ></i>
                ) : (
                  <i
                    onClick={() => handlecommentlike(comment._id)}
                    className="fi fi-rs-heart text-zinc-400 cursor-pointer text-base hover:text-red-400 transition-colors"
                  ></i>
                )}
                <p className="text-sm mb-1 text-zinc-400">
                  {comment.likes.length}
                </p>
              </div>

              <button className=" cursor-pointer flex gap-2">
                <i className="fi fi-sr-comments"></i>{" "}
                <p>{comment.replies.length}</p>
              </button>
            </div>

            <div
              onClick={() => handleactivereply(comment._id)}
              className="px-4 cursor-pointer"
            >
              reply
            </div>

            {/* nested coomment */}
          </div>{" "}
        </>
      )}
      {activereply == comment._id && (
        <div className="px-4 py-5 border-b border-zinc-800 bg-zinc-900/30">
          <textarea
            value={reply}
            onChange={(e) => setreply(e.target.value)}
            placeholder="Reply..."
            className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900 p-4 h-28 text-sm text-white placeholder:text-zinc-500 shadow-lg shadow-black/20 focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all duration-200"
          />

          <button
            onClick={() => handlereply(comment._id)}
            disabled={!reply.trim()}
            className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-xl shadow-lg shadow-cyan-950/30 transition-all duration-200 active:scale-[0.98]"
          >
            <i className="fi fi-rr-paper-plane"></i>
            Add Reply
          </button>
        </div>
      )}

      {/* Nested Comments */}
      <div>
        {comment.replies.length > 0 && (
          <div className="ml-4 sm:ml-6 mt-3 pl-3 sm:pl-4 border-l-2 border-zinc-800 space-y-2">
            <Displaycomments
              comments={comment.replies}
              userid={userid}
              blogid={blogid}
              token={token}
              activereply={activereply}
              setactivereply={setactivereply}
              threedot={threedot}
              setthreedot={setthreedot}
              currenteditcomment={currenteditcomment}
              setcurrenteditcomment={setcurrenteditcomment}
              blogcreaterid={blogcreaterid}
            />
          </div>
        )}
      </div>
    </div>
  ));
}

export default Comment;
