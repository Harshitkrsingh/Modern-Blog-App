import { useState } from "react";

function Input({ type, placeholder, setuserdata, value, field, icon }) {
  const [showpass, setshowpass] = useState(false);

  return (
    <div className="relative">
      <i
        className={
          "fi " + icon + " absolute translate-y-1/2 pl-1 mt-0.5 opacity-50"
        }
      ></i>
      <input
        value={value}
        type={type != "password" ? type :( showpass ? "text" : "password")}
        placeholder={`${placeholder}`}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-4 pl-6 outline-none focus:border-blue-500"
        onChange={(e) =>
          setuserdata((prev) => ({ ...prev, [field]: e.target.value }))
        }
      />

      {type == "password" && (
        <i
          onClick={() => setshowpass((prev) => !prev)}
          className={`fi ${showpass ? " fi-rs-eye " : " fi-rr-eye-crossed "} absolute cursor-pointer translate-y-1/2 right-2 mt-0.5 opacity-70`}
        ></i>
      )}
    </div>
  );
}

export default Input;
