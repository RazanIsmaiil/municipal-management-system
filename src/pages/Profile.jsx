import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import AlertMessage from "../components/AlertMessage";

function Profile() {
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
  });

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [image, setImage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 🌙 DARK MODE
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // ================= FETCH PROFILE =================
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get("/users/profile");
      const profile = response.data.user;

      setUser(profile);
      setFormData({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ================= HANDLERS =================
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePasswordChange = (e) => {
    setPasswordData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowed.includes(file.type)) {
      setError("Only PNG and JPG allowed");
      return;
    }

    setImage(file);
  };

  // ================= UPDATE PROFILE =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.put("/users/profile", formData);

      if (image) {
        const data = new FormData();
        data.append("image", image);

        await api.post("/users/profile-image", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setSuccess("Profile updated successfully");
      setImage(null);
      await fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  // ================= CHANGE PASSWORD =================
  const handleChangePassword = async (e) => {
    e.preventDefault();

    try {
      setPasswordLoading(true);
      setError("");
      setSuccess("");

      await api.put("/users/change-password", passwordData);

      setSuccess("Password changed successfully");

      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Password change failed");
    } finally {
      setPasswordLoading(false);
    }
  };

  const getInitials = (name) =>
    (name || "U")
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();

  // ================= UI =================
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
        <Navbar />
        <div className="p-6 text-gray-800 dark:text-white">
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <PageHeader
          title="My Profile"
          subtitle="Manage your personal information"
        />

        <AlertMessage type="error" message={error} />
        <AlertMessage type="success" message={success} />

        {/* PROFILE CARD */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6 mb-6 flex gap-6">
          <div className="text-center">
            {user?.profile_image ? (
              <img
                src={`http://localhost:5000${user.profile_image}`}
                className="w-32 h-32 rounded-full object-cover"
              />
            ) : (
              <div className="w-32 h-32 bg-blue-100 text-blue-700 flex items-center justify-center rounded-full text-2xl font-bold">
                {getInitials(user.full_name)}
              </div>
            )}

            <p className="mt-3 font-bold text-gray-800 dark:text-white">
              {user.full_name}
            </p>

            <p className="text-sm text-gray-500 dark:text-gray-300">
              {user.email}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 space-y-4">
            <input
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Full Name"
              className="w-full border p-3 rounded dark:bg-gray-700 dark:text-white"
            />

            <input
              value={user.email}
              disabled
              className="w-full border p-3 rounded bg-gray-100 dark:bg-gray-700 dark:text-gray-300"
            />

            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone"
              className="w-full border p-3 rounded dark:bg-gray-700 dark:text-white"
            />

            <input
              type="file"
              onChange={handleImageChange}
              className="w-full border p-2 rounded dark:bg-gray-700 dark:text-white"
            />

            <button
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded w-full"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
            Change Password
          </h2>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <input
              type="password"
              name="current_password"
              value={passwordData.current_password}
              onChange={handlePasswordChange}
              placeholder="Current Password"
              className="w-full border p-3 rounded dark:bg-gray-700 dark:text-white"
            />

            <input
              type="password"
              name="new_password"
              value={passwordData.new_password}
              onChange={handlePasswordChange}
              placeholder="New Password"
              className="w-full border p-3 rounded dark:bg-gray-700 dark:text-white"
            />

            <input
              type="password"
              name="confirm_password"
              value={passwordData.confirm_password}
              onChange={handlePasswordChange}
              placeholder="Confirm Password"
              className="w-full border p-3 rounded dark:bg-gray-700 dark:text-white"
            />

            <button
              disabled={passwordLoading}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded w-full"
            >
              {passwordLoading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>

        {/* SETTINGS */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
            Settings
          </h2>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white">
                Dark Mode
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-300">
                Switch between light and dark theme
              </p>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-14 h-8 rounded-full p-1 transition ${
                darkMode ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full transition ${
                  darkMode ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;