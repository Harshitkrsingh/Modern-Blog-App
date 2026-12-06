import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { logout } from "../src/redux/userslice";
import axios from "axios";

function Navbar() {
  const { token, name, profilepic, username } = useSelector(
    (slice) => slice.user,
  );
  // console.log(profilepic)
  const [profilepopup, setprofilepopup] = useState(false);
  const [searchvalue, setsearchvalue] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  function handlelogout() {
    dispatch(logout());
    setprofilepopup(false);
    navigate("/", { replace: true });
  }
  useEffect(() => {
    setprofilepopup(false);
    if (location.pathname == "/") {
      setsearchvalue("");
    }
  }, [location.pathname]);
  return (
    <div className="w-screen h-screen relative">
      <div className="relative z-100 bg-zinc-900 py-3 text-white px-2 sm:px-5 md:px-10 border-b-black drop-shadow-lg flex items-center justify-between gap-2">
        <div className="flex gap-2 items-center justify-center min-w-0">
          <Link to={"/"}>
            <img
              className="w-8 sm:w-10 md:w-auto shrink-0"
              src="/logo3.svg"
              alt=""
            />
          </Link>
          <div className="relative min-w-0">
            <i className="fi fi-rs-search absolute mt-2 ml-2"></i>
            <input
              className="border border-white focus:outline-none px-7 py-1.5 w-30 sm:w-44 md:w-64 lg:min-w-70 rounded-full text-sm"
              type="text"
              placeholder="Search"
              value={searchvalue ? searchvalue : ""}
              onChange={(e) => setsearchvalue(e.target.value)}
              onKeyDown={(e) => {
                if (e.code == "Enter") {
                  navigate(`/Search?q=${searchvalue}`);
                  // console.log(searchvalue);
                }
              }}
            />
          </div>
        </div>
        <div className="flex gap-3 sm:gap-7 px-3 shrink-0 items-center">
          <Link to={"/create-blog"}>
            <div className="flex items-center gap-2 justify-center">
              <i className="fi fi-rr-edit mt-1"></i>
              <p className="hidden sm:block">write</p>
            </div>
          </Link>

          {token ? (
            <div
              onClick={() => setprofilepopup((prev) => !prev)}
              className="w-8 h-8 rounded-full bg-zinc-800 shrink-0"
            >
              {
                <img
                  className=" w-full h-full rounded-full"
                  src={
                    profilepic
                      ? profilepic
                      : `https://api.dicebear.com/10.x/initials/svg?backgroundColor=ff2e88,00e5ff,ffe600,7cff00,ff6a00,b400ff&seed=${name}`
                  }
                  alt=""
                />
              }
            </div>
          ) : (
            <div className="flex gap-2 sm:gap-3">
              <Link to={"/signin"}>
                <button className="border rounded-full cursor-pointer px-3 sm:px-4 text-xs sm:text-sm bg-green-600 py-1.5 whitespace-nowrap">
                  Signin
                </button>
              </Link>
              <Link to={"signup"}>
                <button className="border rounded-full px-2 sm:px-3 text-xs sm:text-sm cursor-pointer bg-green-600 py-1.5 whitespace-nowrap">
                  Signup
                </button>
              </Link>
            </div>
          )}
        </div>

        {profilepopup && (
          <div
            className="  w-39 md:w-56 max-w-[calc(100vw-1.5rem)] absolute right-3 top-14 z-110
  bg-zinc-800/10
  md:bg-zinc-800/82
  backdrop-blur-2xl
  backdrop-saturate-180
  border border-white/20
  rounded-2xl
  shadow-[0_8px_32px_rgba(0,0,0,0.35)]
  ring-1 ring-white/10
  p-2"
          >
            <div
              onMouseLeave={() => setprofilepopup(false)}
              className="flex flex-col  md:gap-1"
            >
              <Link to={`/@${username}`}>
                <p className="popup">
                  <i className="ri-user-line text-lg"></i>
                  Profile
                </p>
              </Link>
              <Link to={"/Edit-profile"}>
                <p className="popup">
                  <i className="ri-settings-3-line text-lg"></i>
                  Edit profile
                </p>
              </Link>
              <Link to={"/Settings"}>
                <p className="popup  max-sm:bg-zinc-800/50">
                  <i className="ri-settings-3-line text-lg"></i>
                  Settings
                </p>
              </Link>
              <div className="h-px bg-white/15 my-1 mx-2"></div>

              <p
                onClick={handlelogout}
                className="flex items-center gap-3 px-3 py-3 rounded-xl
      text-sm text-red-400
       max-sm:bg-zinc-800/70
      hover:bg-red-400/15
      cursor-pointer transition-all duration-200"
              >
                <i className="ri-logout-box-r-line text-lg"></i>
                Log out
              </p>
            </div>
          </div>
        )}
      </div>

      <Outlet />
    </div>
  );
}

export default Navbar;
