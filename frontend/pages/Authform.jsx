import { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../src/redux/userslice";
import Input from "../Components/input";
import { googleauth } from "../Components/firebaseconfig";

function Authform({ type }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setloading] = useState(false);
  const [userdata, setuserdata] = useState(
    type == "signup"
      ? {
          name: "",
          email: "",
          password: "",
        }
      : {
          email: "",
          password: "",
        },
  );

  async function handlesubmit(e) {
    e.preventDefault();
    setloading(true);
    try {
      let res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/${type}`,
        userdata,
      );
      if (type == "signup") {
        toast.success(res.data.message);
        navigate("/signin");
      } else {
        dispatch(login(res.data.user));
        toast.success(res.data.message);
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      setuserdata(
        type === "signup"
          ? { name: "", email: "", password: "" }
          : { email: "", password: "" },
      );
      setloading(false);
    }
  }

  async function handlegooglelogin() {
    try {
      let data = await googleauth();
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/google-login`,
        { accesstoken: data.accessToken },
      );
      // console.log(res);
      dispatch(login(res.data.user));
      toast.success(res.data.message);
      navigate("/");
    } catch (error) {
      toast.error(error.response.data.message);
      console.log(error.response);
    }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handlesubmit}
        className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg"
      >
        <h1 className="text-3xl font-bold text-center mb-6">
          {type == "signup" ? "Sign Up" : "Welcome Back"}
        </h1>

        {type == "signup" ? (
          <Input
            type={"text"}
            placeholder={"Name"}
            setuserdata={setuserdata}
            field={"name"}
            value={userdata.name}
            icon={"fi-ss-employee-man-alt"}
          />
        ) : (
          ""
        )}

        <Input
          type={"email"}
          placeholder={"Email"}
          setuserdata={setuserdata}
          field={"email"}
          value={userdata.email}
          icon={`fi-bs-at`}
        />
        <Input
          type={"password"}
          placeholder={"Password"}
          setuserdata={setuserdata}
          field={"password"}
          value={userdata.password}
          icon={"fi-sr-lock"}
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full  ${loading ? "cursor-not-allowed disabled:opacity-50 " : ""} py-3 rounded-lg text-white font-semibold ${type == "signup" ? "bg-linear-to-r from-[#0ae4f8] to-[#1479fb]" : "bg-linear-to-r from-[#a30ef4] to-[#f40e6c]"}  hover:opacity-90 transition`}
        >
          {loading
            ? "Please wait..."
            : type == "signup"
              ? "Create Account"
              : "Login"}
        </button>

        <div className="flex items-center justify-center mt-3">or</div>

        {
          <div
            onClick={handlegooglelogin}
            className=" w-full flex gap-3 items-center justify-center  rounded-lg  border border-gray-300 py-3 hover:bg-gray-50 hover:border-gray-400 hover:shadow-md transition-all duration-300 cursor-pointer mt-3  h-12 "
          >
            <img
              className="w-8 h-8 rounded-full"
              src="/googlelogo.jpg"
              alt=""
            />
            <div>Continue with google</div>
          </div>
        }

        <div className="flex justify-center items-center mt-7">
          {" "}
          {type == "signin" ? (
            <p>
              Dont have a account ?{" "}
              <Link className="text-blue-600" to={"/signup"}>
                Sign UP
              </Link>{" "}
            </p>
          ) : (
            <p>
              Already have a account ?{" "}
              <Link className="text-blue-600" to={"/signin"}>
                Sign In
              </Link>
            </p>
          )}{" "}
        </div>
      </form>
    </div>
  );
}

export default Authform;
