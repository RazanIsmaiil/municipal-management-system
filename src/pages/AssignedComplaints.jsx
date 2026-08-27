import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function AssignedComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [updateInputs, setUpdateInputs] = useState({});

  const fetchAssignedComplaints = async () => {
    try {
      setError("");
      const response = await api.get("/complaints/assigned/me");
      setComplaints(response.data.complaints || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch assigned complaints");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await fetchAssignedComplaints();
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleStatusChange = async (complaintId, newStatus) => {
    if (!newStatus) return;

    try {
      setActionLoading(true);

      await api.put(`/complaints/${complaintId}/status`, {
        new_status: newStatus,
        update_message: `Complaint status changed to ${newStatus}`,
      });

      await fetchAssignedComplaints();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateInputChange = (complaintId, value) => {
    setUpdateInputs((prev) => ({
      ...prev,
      [complaintId]: value,
    }));
  };

  const handleAddUpdate = async (complaintId) => {
    const message = updateInputs[complaintId];

    if (!message || !message.trim()) {
      alert("Please enter an update message");
      return;
    }

    try {
      setActionLoading(true);

      await api.post(`/complaints/${complaintId}/update`, {
        update_message: message,
      });

      setUpdateInputs((prev) => ({
        ...prev,
        [complaintId]: "",
      }));

      alert("Update added successfully");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add update");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Submitted":
        return "bg-gray-100 text-gray-700";
      case "In Review":
        return "bg-blue-100 text-blue-700";
      case "Assigned":
        return "bg-purple-100 text-purple-700";
      case "In Progress":
        return "bg-yellow-100 text-yellow-700";
      case "Resolved":
        return "bg-green-100 text-green-700";
      case "Closed":
        return "bg-green-200 text-green-800";
      case "Rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Assigned Complaints</h1>

        {loading && <p>Loading assigned complaints...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && complaints.length === 0 && (
          <div className="bg-white rounded-xl shadow p-6">
            <p>No complaints assigned to you.</p>
          </div>
        )}

        {!loading && !error && complaints.length > 0 && (
          <div className="grid gap-4">
            {complaints.map((complaint) => (
              <div
                key={complaint.complaint_id}
                className="bg-white rounded-xl shadow p-5"
              >
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-5">
                  <div className="flex-1">
                    <div
                      className="cursor-pointer"
                      onClick={() => navigate(`/complaints/${complaint.complaint_id}`)}
                    >
                      <h2 className="text-xl font-semibold">
                        {complaint.title || "Untitled Complaint"}
                      </h2>

                      <p className="text-sm text-gray-500 mb-2">
                        Citizen: {complaint.citizen_name} | Category: {complaint.category_name}
                      </p>

                      <p className="text-gray-700 mb-3">{complaint.description}</p>
                    </div>

                    <div className="text-sm text-gray-600 space-y-2">
                      <div className="flex items-center gap-2">
                        <strong>Status:</strong>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusStyle(
                            complaint.status
                          )}`}
                        >
                          {complaint.status}
                        </span>
                      </div>

                      <p><strong>Neighborhood:</strong> {complaint.neighborhood || "-"}</p>
                      <p><strong>Street:</strong> {complaint.street || "-"}</p>
                      <p><strong>Landmark:</strong> {complaint.landmark || "-"}</p>
                      <p>
                        <strong>Submitted At:</strong>{" "}
                        {new Date(complaint.submitted_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="w-full lg:w-80 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Update Status
                      </label>
                      <select
                        className="w-full border rounded p-2"
                        defaultValue=""
                        disabled={actionLoading}
                        onChange={(e) =>
                          handleStatusChange(complaint.complaint_id, e.target.value)
                        }
                      >
                        <option value="" disabled>
                          Select status
                        </option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Add Update
                      </label>
                      <textarea
                        className="w-full border rounded p-2"
                        rows="3"
                        placeholder="Write update message..."
                        value={updateInputs[complaint.complaint_id] || ""}
                        onChange={(e) =>
                          handleUpdateInputChange(
                            complaint.complaint_id,
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <button
                      onClick={() => handleAddUpdate(complaint.complaint_id)}
                      disabled={actionLoading}
                      className="w-full bg-blue-600 text-white px-4 py-2 rounded"
                    >
                      Add Update
                    </button>

                    <button
                      onClick={() => navigate(`/complaints/${complaint.complaint_id}`)}
                      className="w-full bg-gray-700 text-white px-4 py-2 rounded"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AssignedComplaints;