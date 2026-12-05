import axios from "axios";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

function Verifyuseremail() {
  const { verificationtoken } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function verifyuser() {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/verify-email/${verificationtoken}`,
        );
        toast.success(res.data.message);
        navigate("/signin");
      } catch (err) {
        toast.error(err.response.data.message);
      }
    }
    verifyuser();
  }, [verificationtoken]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-sm">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">✦ BlogSpace</h1>

        <h2 className="text-xl font-semibold mb-3">Verify Your Email ✉️</h2>

        <p className="text-gray-500">Thanks for joining us!.</p>

        <p className="text-sm text-gray-400 mt-4">
          Verification token received!
        </p>
      </div>
    </div>
  );
}

export default Verifyuseremail;
