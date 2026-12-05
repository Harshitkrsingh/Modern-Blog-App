import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../src/redux/userslice";

function Editprofile() {
  const {
    token,
    id: userid,
    bio,
    username,
    email,
    profilepic,
    name,
  } = useSelector((slice) => slice.user);

  const initialdata = {
    profilepic: profilepic,
    bio: bio,
    name: name,
    username: username,
  };
  const [newuserdata, setnewuserdata] = useState(initialdata);
  const dispatch = useDispatch();
  const [isloading, setisloading] = useState(false);

  //   console.log(newuserdata)

  const isdisabled =
    JSON.stringify(newuserdata) === JSON.stringify(initialdata);

  function handlechange(e) {
    const { name, value, files } = e.target;
    if (files) {
      setnewuserdata((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setnewuserdata((prev) => ({ ...prev, [name]: value }));
    }
  }

  async function handleupdatebutton(e) {
    e.preventDefault();

    setisloading(true);
    const formdata = new FormData();

    formdata.append("name", newuserdata.name);
    formdata.append("username", newuserdata.username);
    if (newuserdata.profilepic) {
      formdata.append("profilepic", newuserdata.profilepic);
    }
    formdata.append("bio", newuserdata.bio);
    try {
      let res = await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/users/${userid}`,
        formdata,
        {
          headers: {
            "content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      console.log(res);
      toast.success(res.data.message);
      dispatch(login({ ...res.data.userr, token, email, id: userid }));

      //   console.log(formdata);
      // navigate("/");
    } catch (err) {
      //   console.log(err);
      console.log(err.response);
      toast.error(err.response.data.message);
    } finally {
      setisloading(false);
    }
  }
  //   console.log(formdata, newuserdata);

  //   console.log(isdisabled);
  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-slate-50 flex justify-center items-center px-4 py-12">
      {/* Background Glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-pink-300/30 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-20 -right-32 w-96 h-96 bg-blue-300/30 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Main Card */}
      <form
        onSubmit={handleupdatebutton}
        className="relative z-10 w-full max-w-3xl bg-white/80 backdrop-blur-xl border border-gray-200 shadow-xl rounded-3xl p-7 sm:p-10 flex flex-col gap-7"
      >
        {/* Heading */}
        <div className="text-center mb-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Edit Profile
          </h1>

          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            Update your profile and make it even better.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">Photo</label>

          <label
            htmlFor="image"
            className="w-30 h-30 rounded-full border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all cursor-pointer overflow-hidden flex justify-center items-center"
          >
            {newuserdata.profilepic ? (
              <img
                src={
                  typeof newuserdata?.profilepic == "string"
                    ? profilepic
                    : URL.createObjectURL(newuserdata?.profilepic)
                }
                alt=""
              />
            ) : (
              <div className="text-center">
                <div className="text-4xl mb-3">📷</div>
              </div>
            )}
          </label>

          <input
            id="image"
            type="file"
            name="profilepic"
            // accept="image/png,image/jpeg,image/jpg"
            className="hidden"
            // onChange={(e) =>
            //   setnewuserdata((prev) => ({
            //     ...prev,
            //     profilepic: e.target.files[0],
            //   }))
            // }
            onChange={handlechange}
          />

          <p
            onClick={() =>
              setnewuserdata((prev) => ({ ...prev, profilepic: null }))
            }
            className="text-red-500  ml-7 cursor-pointer "
          >
            Remove
          </p>
        </div>

        {/* name */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">Name</label>

          <input
            defaultValue={newuserdata.name}
            type="text"
            placeholder="name"
            name="name"
            className="w-full h-14 border border-gray-200 bg-gray-50 rounded-2xl px-5 outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            // onChange={(e) =>
            //   setnewuserdata((prev) => ({
            //     ...prev,
            //     name: e.target.value,
            //   }))
            // }
            onChange={handlechange}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">
            Username
          </label>

          <input
            defaultValue={newuserdata.username}
            type="text"
            name="username"
            placeholder="username"
            className="w-full h-14 border border-gray-200 bg-gray-50 rounded-2xl px-5 outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            onChange={handlechange}
          />
        </div>

        {/* username */}
        <div className="flex flex-col gap-2">
          <label htmlFor="bio" className="text-sm font-semibold text-gray-700">
            Bio
          </label>

          <textarea
            defaultValue={newuserdata.bio}
            id="bio"
            name="bio"
            placeholder="Write something interesting..."
            className="w-full min-h-30 border border-gray-200 bg-gray-50 rounded-2xl px-5 py-4 outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"
            // onChange={(e) =>
            //   setnewuserdata((prev) => ({
            //     ...prev,
            //     bio: e.target.value,
            //   }))
            // }
            onChange={handlechange}
          />
        </div>

        {/* Image */}

        {/* Submit */}
        <button
          disabled={isdisabled || isloading}
          type="submit"
          className="w-full h-14 rounded-2xl bg-linear-to-r disabled:cursor-not-allowed disabled:opacity-30 from-blue-600 to-indigo-600 text-white font-semibold text-lg shadow-lg shadow-blue-500/20 hover:scale-[1.01] hover:shadow-blue-500/30 active:scale-[0.99] transition-all"
        >
          Update
        </button>
      </form>
    </div>
  );
}

export default Editprofile;
