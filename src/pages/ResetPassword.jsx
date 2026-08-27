import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import AlertMessage from "../components/AlertMessage";

function ResetPassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    token: "",
    new_password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      await api.post("/auth/reset-password", formData);

      setSuccess("Password reset successfully.");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Reset Password</h2>
          <p className="text-gray-500 mt-2">
            Enter your token and new password
          </p>
        </div>

        <AlertMessage type="error" message={error} />
        <AlertMessage type="success" message={success} />

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reset Token
          </label>
          <textarea
            name="token"
            placeholder="Paste reset token here"
            className="w-full border border-gray-300 p-3 rounded-lg min-h-[100px] focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={formData.token}
            onChange={handleChange}
          />
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            New Password
          </label>
          <input
            type="password"
            name="new_password"
            placeholder="Enter new password"
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={formData.new_password}
            onChange={handleChange}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-lg transition disabled:opacity-70"
          disabled={loading}
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>

        <div className="mt-5 text-center">
          <p className="text-gray-600">
            Back to{" "}
            <Link to="/login" className="text-orange-600 hover:text-orange-700 font-medium">
              Login
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default ResetPassword;