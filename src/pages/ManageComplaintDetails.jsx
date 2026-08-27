import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function ManageComplaintDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchComplaint = async () => {
    try {
      const response = await api.get(`/complaints/${id}`);
      setComplaint(response.data.complaint || null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch complaint");
    }
  };

  const fetchSupervisors = async () => {
    try {
      const response = await api.get("/users/supervisors");
      setSupervisors(response.data.supervisors || []);
    } catch (err) {
      console.error(
        err.response?.data?.message || "Failed to fetch supervisors"
      );
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        await Promise.all([fetchComplaint(), fetchSupervisors()]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    if (!newStatus) return;

    try {
      setActionLoading(true);

      await api.put(`/complaints/${id}/status`, {
        new_status: newStatus,
        update_message: `Complaint status changed to ${newStatus}`,
      });

      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignSupervisor = async (supervisorId) => {
    if (!supervisorId) return;

    try {
      setActionLoading(true);

      await api.put(`/complaints/${id}/assign`, {
        supervisor_id: Number(supervisorId),
      });

      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to assign supervisor");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-5xl mx-auto p-6">
          <p>Loading complaint...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-5xl mx-auto p-6">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-5xl mx-auto p-6">
          <p>Complaint not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6">
        <button
          onClick={() => navigate("/admin/complaints")}
          className="text-blue-600 mb-4"
        >
          ← Back to Manage Complaints
        </button>

        <h1 className="text-3xl font-bold mb-6">Manage Complaint</h1>

        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
            <div className="flex-1">
              <h2 className="text-xl font-semibold">
                {complaint.title || "Untitled Complaint"}
              </h2>

              <p className="text-gray-700 mb-3 mt-2">
                {complaint.description}
              </p>

              <div className="text-sm text-gray-600 space-y-2">
                <div className="flex items-center gap-2">
                  <strong>Status:</strong>

                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      complaint.status === "Submitted"
                        ? "bg-gray-100 text-gray-700"
                        : complaint.status === "In Review"
                        ? "bg-blue-100 text-blue-700"
                        : complaint.status === "Assigned"
                        ? "bg-purple-100 text-purple-700"
                        : complaint.status === "In Progress"
                        ? "bg-yellow-100 text-yellow-700"
                        : complaint.status === "Resolved"
                        ? "bg-green-100 text-green-700"
                        : complaint.status === "Closed"
                        ? "bg-green-200 text-green-800"
                        : complaint.status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {complaint.status}
                  </span>
                </div>

                <p>
                  <strong>Category:</strong> {complaint.category_name || "-"}
                </p>
                <p>
                  <strong>Neighborhood:</strong> {complaint.neighborhood || "-"}
                </p>
                <p>
                  <strong>Street:</strong> {complaint.street || "-"}
                </p>
                <p>
                  <strong>Landmark:</strong> {complaint.landmark || "-"}
                </p>
                <p>
                  <strong>Detailed Address:</strong>{" "}
                  {complaint.detailed_address || "-"}
                </p>
                <p>
                  <strong>Assigned To:</strong>{" "}
                  {complaint.supervisor_name || "Not assigned"}
                </p>
                <p>
                  <strong>Submitted At:</strong>{" "}
                  {complaint.submitted_at
                    ? new Date(complaint.submitted_at).toLocaleString()
                    : "-"}
                </p>
              </div>
            </div>

            <div className="w-full lg:w-72 space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Update Status
                </label>
                <select
                  className="w-full border rounded p-2"
                  defaultValue=""
                  disabled={actionLoading}
                  onChange={(e) => handleStatusChange(e.target.value)}
                >
                  <option value="" disabled>
                    Select status
                  </option>
                  <option value="Submitted">Submitted</option>
                  <option value="In Review">In Review</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Assign Supervisor
                </label>
                <select
                  className="w-full border rounded p-2"
                  defaultValue=""
                  disabled={actionLoading}
                  onChange={(e) => handleAssignSupervisor(e.target.value)}
                >
                  <option value="" disabled>
                    Select supervisor
                  </option>
                  {supervisors.map((supervisor) => (
                    <option
                      key={supervisor.user_id}
                      value={supervisor.user_id}
                    >
                      {supervisor.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => navigate(`/complaints/${complaint.complaint_id}`)}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManageComplaintDetails;