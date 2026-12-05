import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

function Settingspage() {
  const { token, username, showlikedblogs, showsavedblogs } = useSelector(
    (state) => state.user,
  );
  const [user, setuser] = useState(null);

  async function retreivinguser() {
    try {
      // setloading(true);
      //   console.log("1");
      const profileusername = username?.startsWith("@")
        ? username.slice(1)
        : username;

      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/users/${profileusername}`,
      );
      //   console.log(res);
      setuser(res.data.User);
      setdata({
        showlikedblogs: res.data.User.showlikedblogs,
        showsavedblogs: res.data.User.showsavedblogs,
      });
    } catch (err) {
      //   console.log(err);
      console.log(err.response);
      toast.error(err.response?.data?.message || "Unable to retrieve user");
      setuser(null);
    } finally {
      // setloading(false);
    }
  }

  // console.log(user);
  //   console.log(showlikedblogs, showsavedblogs);
  const [data, setdata] = useState({
    showlikedblogs: user?.showlikedblogs,
    showsavedblogs: user?.showsavedblogs,
  });
  //   console.log(token)

  async function updatesettings() {
    try {
      const res = await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/Showlikeandsave`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  }

  useEffect(() => {
    if (token && username) {
      retreivinguser();
    }
  }, [token, username]);

  return (
  <div className="w-full min-h-screen bg-zinc-950 text-white px-4 sm:px-6 py-8">
    <div className="w-full max-w-3xl mx-auto bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-8 flex flex-col gap-8">

      <h1 className="font-bold text-2xl border-b border-zinc-700 pb-4">
        Settings
      </h1>

      <div className="w-full flex flex-col gap-2">
        <label className="text-sm font-semibold text-zinc-300">
          Show Liked Blogs
        </label>

        <select
          className="w-full border border-zinc-700 bg-zinc-800 text-white rounded-xl h-11 px-3 outline-none"
          value={data.showlikedblogs}
          onChange={(e) => {
            setdata((prev) => ({
              ...prev,
              showlikedblogs: e.target.value == "true" ? true : false,
            }));
          }}
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </select>
      </div>

      <div className="w-full flex flex-col gap-2">
        <label className="text-sm font-semibold text-zinc-300">
          Show Saved Blogs
        </label>

        <select
          className="w-full border border-zinc-700 bg-zinc-800 text-white rounded-xl h-11 px-3 outline-none"
          value={data.showsavedblogs}
          onChange={(e) => {
            setdata((prev) => ({
              ...prev,
              showsavedblogs: e.target.value == "true" ? true : false,
            }));
          }}
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </select>
      </div>

      <button
        onClick={updatesettings}
        className="w-full sm:w-1/2 mx-auto h-12 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:opacity-90 active:scale-95 transition-all"
      >
        Update
      </button>

    </div>
  </div>
);
}

export default Settingspage;
