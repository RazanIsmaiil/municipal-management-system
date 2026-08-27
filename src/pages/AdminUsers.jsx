import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import AlertMessage from "../components/AlertMessage";
import api from "../api/axios";

function getInitials(name) {
  return (name || "")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function getRoleBadge(role) {
  switch (role) {
    case "citizen":
      return "bg-blue-100 text-blue-700";
    case "supervisor":
      return "bg-yellow-100 text-yellow-700";
    case "admin":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getRoleLabel(role) {
  switch (role) {
    case "citizen":
      return "Citizen";
    case "supervisor":
      return "Supervisor";
    case "admin":
      return "Admin";
    default:
      return role;
  }
}

function getStatusUI(isActive) {
  if (isActive) {
    return {
      dot: "bg-green-500",
      text: "text-green-600",
      label: "Active",
    };
  }

  return {
    dot: "bg-gray-300",
    text: "text-gray-400",
    label: "Inactive",
  };
}

function AddSupervisorModal({ onClose, onSave, saving }) {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">Add Supervisor</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter phone"
            />
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-700">
            Role will be set automatically to <strong>Supervisor</strong>.
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-60"
            >
              {saving ? "Saving..." : "Add Supervisor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const pageSize = 8;

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");
      setUsers(response.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return users;

    return users.filter(
      (user) =>
        user.full_name?.toLowerCase().includes(value) ||
        user.email?.toLowerCase().includes(value) ||
        user.role?.toLowerCase().includes(value)
    );
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage]);

  const handlePrev = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleToggleStatus = async (userId, isCurrentlyActive) => {
    const confirmed = window.confirm(
      isCurrentlyActive
        ? "Are you sure you want to deactivate this user?"
        : "Are you sure you want to activate this user?"
    );

    if (!confirmed) return;

    try {
      setActionLoadingId(userId);
      setError("");
      setSuccess("");

      const response = await api.patch(`/users/${userId}/toggle-status`);
      setSuccess(response.data.message || "User status updated successfully.");

      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user status");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleAddSupervisor = async (formData) => {
    try {
      setSaveLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post("/users/create-supervisor", formData);

      setSuccess(response.data.message || "Supervisor created successfully.");
      setShowAddModal(false);

      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create supervisor");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <PageHeader
          title="User Management"
          subtitle="Manage citizens, supervisors, and admins."
        />

        <AlertMessage type="error" message={error} />
        <AlertMessage type="success" message={success} />

        <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-800">All Users</h2>

            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full md:w-80">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                  🔍
                </span>

                <input
                  type="text"
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition whitespace-nowrap"
              >
                + Add Supervisor
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-6 text-gray-500">Loading users...</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead className="bg-gray-50 text-left">
                    <tr className="text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-6 py-4 font-semibold">Name</th>
                      <th className="px-6 py-4 font-semibold">Email</th>
                      <th className="px-6 py-4 font-semibold">Role</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedUsers.map((user) => {
                      const isActive =
                        user.is_active === 1 || user.is_active === true;
                      const statusUI = getStatusUI(isActive);

                      return (
                        <tr
                          key={user.user_id}
                          className="border-t border-gray-100 hover:bg-gray-50 transition"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm font-semibold">
                                {getInitials(user.full_name)}
                              </div>

                              <div className="font-medium text-gray-800">
                                {user.full_name}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-gray-500 text-sm">
                            {user.email}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getRoleBadge(
                                user.role
                              )}`}
                            >
                              {getRoleLabel(user.role)}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${statusUI.dot}`}
                              />
                              <span className={`text-sm ${statusUI.text}`}>
                                {statusUI.label}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex justify-center">
                              <button
                                onClick={() =>
                                  handleToggleStatus(user.user_id, isActive)
                                }
                                disabled={actionLoadingId === user.user_id}
                                className="text-gray-400 hover:text-blue-600 transition disabled:opacity-50"
                                title={isActive ? "Deactivate user" : "Activate user"}
                              >
                                <span className="text-sm">✏️</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {paginatedUsers.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-gray-500"
                        >
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-sm text-gray-500">
                <p>
                  Showing{" "}
                  {filteredUsers.length === 0
                    ? 0
                    : (currentPage - 1) * pageSize + 1}
                  {" "}to{" "}
                  {Math.min(currentPage * pageSize, filteredUsers.length)}
                  {" "}of {filteredUsers.length} users
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrev}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-500 disabled:opacity-50 hover:bg-gray-50 transition"
                  >
                    ← Previous
                  </button>

                  <button
                    onClick={handleNext}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-500 disabled:opacity-50 hover:bg-gray-50 transition"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showAddModal && (
        <AddSupervisorModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAddSupervisor}
          saving={saveLoading}
        />
      )}
    </div>
  );
}

export default AdminUsers;