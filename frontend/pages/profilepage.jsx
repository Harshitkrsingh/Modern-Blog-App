import axios from "axios";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import Displayblogs from "../Components/Displayblogs";

function Profilepage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const [user, setuser] = useState(null);
  const [loading, setloading] = useState(true);
  const location = useLocation();
  const loggedinuser = useSelector((state) => state.user);
  const isfollowing = user?.followers?.some(
    (follower) =>
      follower._id === loggedinuser?.id || follower._id === loggedinuser?._id,
  );

  async function retreivinguser() {
    try {
      setloading(true);

      const profileusername = username.startsWith("@")
        ? username.slice(1)
        : username;

      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/users/${profileusername}`,
      );

      setuser(res.data.User);
    } catch (err) {
      console.log(err.response);
      toast.error(err.response?.data?.message || "Unable to retrieve user");
      setuser(null);
    } finally {
      setloading(false);
    }
  }

  async function handlefollowbtn(e) {
    // console.log(blogdata._id);
    e.preventDefault();
    try {
      if (loggedinuser.token) {
        let res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/Follow/${user._id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${loggedinuser.token}`,
            },
          },
        );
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
    retreivinguser();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-zinc-700 border-t-cyan-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col justify-center items-center text-white">
        <h1 className="text-4xl font-bold">404</h1>
        <p className="text-zinc-500 mt-3">User not found</p>
        <Link to="/" className="text-cyan-400 mt-5 hover:underline">
          Go Home
        </Link>
      </div>
    );
  }

  const blogs = user.blogs || [];
  const currentblogs =
    location.pathname === `/${username}`
      ? blogs.filter((blog) => blog.draft !== true)
      : location.pathname === `/${username}/Saved`
        ? user.savedblogs || []
        : location.pathname === `/${username}/Liked`
          ? user.likedblog || []
          : blogs.filter((blog) => blog.draft === true);
  const followers = user.followers || [];
  const following = user.following || [];
  // console.log(user);
  function renderdifferentcommponent() {
    // console.log("1");
    // console.log(location.pathname, "-", `/${username}/Saved`);
    if (location.pathname == `/${username}`) {
      return (
        <Displayblogs
          blogs={blogs.filter((blog) => {
            return blog.draft != true;
          })}
        />
      );
    } else if (location.pathname == `/${username}/Saved`) {
      return <Displayblogs blogs={user.savedblogs} />;
    } else if (location.pathname == `/${username}/Liked`) {
      return <Displayblogs blogs={user.likedblog} />;
    } else {
      return loggedinuser.id == user._id ? (
        <Displayblogs
          blogs={blogs.filter((blog) => {
            return blog.draft == true;
          })}
        />
      ) : (
        navigate(`/${username}`)
      );
    }
  }

  const ismyprofile =
    loggedinuser?.id === user._id || loggedinuser?._id === user._id;

  function getavatar(name) {
    return name?.charAt(0)?.toUpperCase() || "?";
  }

  function formatdate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Top Profile Section */}
      <div className="border-b border-zinc-800 bg-linear-to-b from-zinc-900 to-zinc-950">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-col sm:flex-row gap-7 items-center sm:items-start">
            {/* Avatar */}
            <div className="shrink-0">
              {user.profilepic ? (
                <img
                  src={user.profilepic}
                  alt={user.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-zinc-800 shadow-xl"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-linear-to-br from-cyan-400 to-blue-700 flex items-center justify-center text-5xl font-bold shadow-xl">
                  {getavatar(user.name)}
                </div>
              )}
            </div>

            {/* Profile Details */}
            <div className="flex-1 text-center sm:text-left w-full">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    {user.name}
                  </h1>

                  <p className="text-zinc-500 mt-2">@{user.username}</p>
                </div>

                {/* Conditional Buttons */}
                {ismyprofile ? (
                  <Link to={"/Edit-profile"}>
                    <button className="px-6 py-2.5 rounded-full border border-zinc-600 hover:border-cyan-400 hover:text-cyan-400 transition-all font-semibold">
                      Edit Profile
                    </button>
                  </Link>
                ) : (
                  <div>
                    {isfollowing ? (
                      <button
                        onClick={(e) => {
                          handlefollowbtn(e);
                        }}
                        className="px-7 py-2.5 rounded-full text-green-400 hover:text-green-300 font-semibold transition-all"
                      >
                        {" "}
                        Following
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          handlefollowbtn(e);
                        }}
                        className="px-7 py-2.5 rounded-full bg-green-400 text-black hover:bg-green-300 font-semibold transition-all"
                      >
                        Follow
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Bio */}
              <p className="text-zinc-300 mt-5 max-w-2xl leading-7 text-sm sm:text-base">
                {user.bio || "No bio added yet."}
              </p>

              {/* Stats */}
              <div className="flex justify-center sm:justify-start gap-8 sm:gap-12 mt-7">
                <div>
                  <h2 className="text-2xl font-bold">{blogs.length}</h2>
                </div>

                <div>
                  <h2 className="text-2xl font-bold">{followers.length}</h2>
                  <p className="text-sm text-zinc-500 mt-1">Followers</p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold">{following.length}</h2>
                  <p className="text-sm text-zinc-500 mt-1">Following</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Stories Section */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-5 mb-8">
              <div>
                <div className="flex gap-3 md:gap-12 lg:gap-15">
                  <Link to={`/${username}`}>
                    <h2
                      className={`text-xl md:text-2xl ${location.pathname == `/${username}` ? "border-b-2" : ""}  font-bold`}
                    >
                      Stories
                    </h2>
                  </Link>
                  {user.showsavedblogs || loggedinuser.id == user._id ? (
                    <Link to={`/${username}/Saved`}>
                      <h2
                        className={`text-xl md:text-2xl ${location.pathname == `/${username}/Saved` ? "border-b-2" : ""}  font-bold`}
                      >
                        Saved
                      </h2>
                    </Link>
                  ) : null}
                  {user.showlikedblogs || loggedinuser.id == user._id ? (
                    <Link to={`/${username}/Liked`}>
                      <h2
                        className={`text-xl md:text-2xl ${location.pathname == `/${username}/Liked` ? "border-b-2" : ""}  font-bold`}
                      >
                        Liked
                      </h2>
                    </Link>
                  ) : null}
                  {loggedinuser.id == user._id && (
                    <Link to={`/${username}/Draft`}>
                      <h2
                        className={`text-xl md:text-2xl ${location.pathname == `/${username}/Draft` ? "border-b-2" : ""}  font-bold`}
                      >
                        Draft
                      </h2>
                    </Link>
                  )}
                </div>

                <p className="text-zinc-500 text-sm mt-1">
                  Stories published by {user.name}
                </p>
              </div>

              <span className="text-sm text-cyan-400 font-semibold">
                {blogs.length} Posts
              </span>
            </div>

            {currentblogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-800 py-20 text-center">
                <div className="text-5xl mb-4">✍️</div>

                <h3 className="text-xl font-semibold">No stories published</h3>

                <p className="text-zinc-500 text-sm mt-2">
                  When {user.name} publishes a story, it will appear here.
                </p>
              </div>
            ) : (
              <Displayblogs blogs={currentblogs} />
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-10">
            {/* Followers */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">Followers</h2>

                <span className="text-sm text-zinc-500">
                  {followers.length}
                </span>
              </div>

              {followers.length === 0 ? (
                <p className="text-sm text-zinc-500">No followers yet.</p>
              ) : (
                <div className="space-y-4">
                  {followers.map((follower) => (
                    <Link
                      to={`/${"@" + follower.username}`}
                      key={follower._id}
                      className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-zinc-900 transition-colors group"
                    >
                      {follower.profilepic ? (
                        <img
                          src={follower.profilepic}
                          alt={follower.name}
                          className="w-11 h-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-cyan-400">
                          {getavatar(follower.name)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold group-hover:text-cyan-400 transition-colors truncate">
                          {follower.name}
                        </p>

                        <p className="text-xs text-zinc-500 truncate">
                          @{follower.username}
                        </p>
                      </div>

                      <span className="text-zinc-600 group-hover:text-cyan-400">
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-zinc-800"></div>

            {/* Following */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">Following</h2>

                <span className="text-sm text-zinc-500">
                  {following.length}
                </span>
              </div>

              {following.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  Not following anyone yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {following.map((person) => (
                    <Link
                      to={`/${"@" + person.username}`}
                      key={person._id}
                      className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-zinc-900 transition-colors group"
                    >
                      {person.profilepic ? (
                        <img
                          src={person.profilepic}
                          alt={person.name}
                          className="w-11 h-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-cyan-400">
                          {getavatar(person.name)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold group-hover:text-cyan-400 transition-colors truncate">
                          {person.name}
                        </p>

                        <p className="text-xs text-zinc-500 truncate">
                          @{person.username}
                        </p>
                      </div>

                      <span className="text-zinc-600 group-hover:text-cyan-400">
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-zinc-800 pt-5 text-xs text-zinc-600 leading-6">
              Share your thoughts, discover new stories and connect with
              writers.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Profilepage;
