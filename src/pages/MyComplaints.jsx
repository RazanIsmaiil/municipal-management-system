import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import AlertMessage from "../components/AlertMessage";

function MyComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/complaints/my");
      setComplaints(response.data.complaints || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <LoadingSpinner text="Loading complaints..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-5xl mx-auto p-6">
          <PageHeader
            title="My Complaints"
            subtitle="Track all complaints you have submitted."
          />
          <AlertMessage type="error" message={error} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6">
        <PageHeader
          title="My Complaints"
          subtitle="Track all complaints you have submitted."
        />

        {complaints.length === 0 ? (
          <EmptyState
            title="No complaints yet"
            description="You have not submitted any complaints yet."
          />
        ) : (
          <div className="grid gap-4">
            {complaints.map((complaint) => (
              <div
                key={complaint.complaint_id}
                onClick={() => navigate(`/complaints/${complaint.complaint_id}`)}
                className="bg-white rounded-2xl shadow p-5 cursor-pointer hover:shadow-lg transition border border-orange-200"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3 mb-3">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">
                      {complaint.title || "Untitled Complaint"}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Category: {complaint.category_name}
                    </p>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-600 text-sm font-medium self-start">
                    {complaint.status}
                  </span>
                </div>

                <p className="text-gray-700 mb-4">{complaint.description}</p>

                <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-600">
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
                    <strong>Submitted At:</strong>{" "}
                    {complaint.submitted_at
                      ? new Date(complaint.submitted_at).toLocaleString()
                      : "-"}
                  </p>
                  <p>
                    <strong>Last Updated:</strong>{" "}
                    {complaint.updated_at
                      ? new Date(complaint.updated_at).toLocaleString()
                      : "-"}
                  </p>
                </div>

                {complaint.resolution_details && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="font-semibold text-green-700 mb-1">
                      Resolution Details
                    </p>
                    <p className="text-green-700">
                      {complaint.resolution_details}
                    </p>
                  </div>
                )}

                {complaint.service_rating && (
                  <div className="mt-3 text-sm text-gray-600">
                    <strong>Service Rating:</strong> {complaint.service_rating}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyComplaints;