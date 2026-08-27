import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import AlertMessage from "../components/AlertMessage";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setToken("");

    try {
      setLoading(true);

      const response = await api.post("/auth/forgot-password", { email });

      setSuccess("Password reset token created successfully.");
      setToken(response.data.token || "");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to process request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Forgot Password</h2>
          <p className="text-gray-500 mt-2">
            Enter your email to generate a reset token
          </p>
        </div>

        <AlertMessage type="error" message={error} />
        <AlertMessage type="success" message={success} />

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {token && (
          <div className="mb-4 bg-gray-50 border rounded-lg p-3">
            <p className="text-sm text-gray-600 mb-1">Reset Token</p>
            <p className="text-sm font-mono break-all text-gray-800">{token}</p>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-lg transition disabled:opacity-70"
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate Reset Token"}
        </button>

        <div className="mt-5 text-center space-y-2">
          <p className="text-gray-600">
            Remembered your password?{" "}
            <Link to="/login" className="text-orange-600 hover:text-orange-700 font-medium">
              Login
            </Link>
          </p>

          <p className="text-gray-600">
            Already have a token?{" "}
            <Link to="/reset-password" className="text-orange-600 hover:text-orange-700 font-medium">
              Reset Password
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default ForgotPassword;