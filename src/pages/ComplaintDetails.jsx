import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { MapContainer, TileLayer, Marker } from "react-leaflet";

function ComplaintDetails() {
  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingError, setRatingError] = useState("");
  const [ratingSuccess, setRatingSuccess] = useState("");
  const [submittedRating, setSubmittedRating] = useState(null);

  useEffect(() => {
    const fetchComplaintDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [complaintRes, updatesRes, imagesRes] = await Promise.all([
          api.get(`/complaints/${id}`),
          api.get(`/complaints/${id}/updates`),
          api.get(`/complaints/${id}/images`),
        ]);

        const complaintData = complaintRes.data.complaint;
        setComplaint(complaintData);
        setUpdates(updatesRes.data.updates || []);
        setImages(imagesRes.data.images || []);

        if (complaintData?.service_rating) {
          setSubmittedRating({
            service_rating: complaintData.service_rating,
            citizen_feedback: complaintData.citizen_feedback || "",
          });
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load complaint details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComplaintDetails();
  }, [id]);

  const handleSubmitRating = async () => {
    if (!rating) {
      setRatingError("Please select a rating first.");
      return;
    }

    try {
      setRatingLoading(true);
      setRatingError("");
      setRatingSuccess("");

      await api.post(`/complaints/${id}/rate`, {
        service_rating: rating,
        feedback: feedback,
      });

      setSubmittedRating({
        service_rating: rating,
        citizen_feedback: feedback,
      });

      setComplaint((prev) => ({
        ...prev,
        service_rating: rating,
        citizen_feedback: feedback,
      }));

      setRatingSuccess("Feedback submitted successfully.");
    } catch (err) {
      setRatingError(
        err.response?.data?.message || "Failed to submit feedback"
      );
    } finally {
      setRatingLoading(false);
    }
  };

  const canRate =
    complaint &&
    (complaint.status === "Resolved" || complaint.status === "Closed") &&
    !complaint.service_rating &&
    !submittedRating?.service_rating;

  const currentDisplayedRating =
    submittedRating?.service_rating || complaint?.service_rating || 0;

  const currentDisplayedFeedback =
    submittedRating?.citizen_feedback || complaint?.citizen_feedback || "";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <Navbar />
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-xl shadow p-6">
            Loading complaint details...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <Navbar />
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-xl shadow p-6 text-red-600">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <Navbar />
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-xl shadow p-6">
            Complaint not found.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 p-6">
      <Navbar />

      <div className="max-w-5xl mx-auto">
        <div className="mb-4">
          <Link to="/my-complaints" className="text-blue-600">
            ← Back to My Complaints
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold">
                {complaint.title || "Untitled Complaint"}
              </h1>
              <p className="text-gray-500 mt-1">
                Category: {complaint.category_name}
              </p>
            </div>

            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
              {complaint.status}
            </span>
          </div>

          <p className="text-gray-700 mb-4">{complaint.description}</p>

          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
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
              {new Date(complaint.submitted_at).toLocaleString()}
            </p>
            <p>
              <strong>Updated At:</strong>{" "}
              {new Date(complaint.updated_at).toLocaleString()}
            </p>
          </div>
          {complaint.latitude && complaint.longitude && (
  <div className="bg-white rounded-xl shadow p-6 mb-6">
    <h2 className="text-2xl font-bold mb-4">Complaint Location</h2>

    <div className="h-72 rounded-xl overflow-hidden border border-gray-200">
      <MapContainer
        center={[
          Number(complaint.latitude),
          Number(complaint.longitude),
        ]}
        zoom={15}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker
          position={[
            Number(complaint.latitude),
            Number(complaint.longitude),
          ]}
        />
      </MapContainer>
    </div>

    <p className="text-sm text-gray-500 mt-3">
      Selected location:{" "}
      {Number(complaint.latitude).toFixed(6)},{" "}
      {Number(complaint.longitude).toFixed(6)}
    </p>
  </div>
)}

          {complaint.resolution_details && (
            <div className="mt-5 bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-700 mb-2">
                Resolution Details
              </h3>
              <p className="text-green-700">{complaint.resolution_details}</p>
            </div>
          )}
        </div>

        {canRate && (
          <div className="bg-white rounded-2xl shadow p-6 border border-red-100 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-red-500 text-2xl">★</span>
              <h2 className="text-2xl font-bold text-slate-800">
                Rate this Resolution
              </h2>
            </div>

            <p className="text-gray-600 mb-5">
              How satisfied are you with the way this complaint was handled?
            </p>

            {ratingError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                {ratingError}
              </div>
            )}

            {ratingSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 mb-4">
                {ratingSuccess}
              </div>
            )}

            <div className="flex gap-2 mb-6">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoveredStar || rating);

                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    onClick={() => setRating(star)}
                    className={`text-4xl transition ${
                      active ? "text-red-500" : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                );
              })}
            </div>

            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Any additional feedback?"
              className="w-full min-h-[120px] border border-gray-200 rounded-xl p-4 mb-5 focus:outline-none focus:ring-2 focus:ring-red-400"
            />

            <button
              onClick={handleSubmitRating}
              disabled={ratingLoading}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition disabled:opacity-60"
            >
              {ratingLoading ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>
        )}

        {currentDisplayedRating > 0 && (
          <div className="bg-white rounded-2xl shadow p-6 border border-green-100 mb-6">
            <h3 className="text-xl font-bold text-slate-800 mb-3">
              Your Feedback
            </h3>

            <div className="flex gap-1 text-3xl mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={
                    star <= currentDisplayedRating
                      ? "text-red-500"
                      : "text-gray-300"
                  }
                >
                  ★
                </span>
              ))}
            </div>

            <p className="text-gray-700">
              {currentDisplayedFeedback || "No additional feedback provided."}
            </p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">Images</h2>

          {images.length === 0 ? (
            <p className="text-gray-500">No images uploaded.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {images.map((img) => (
                <div
                  key={img.image_id}
                  className="border rounded-lg overflow-hidden"
                >
                  <img
                    src={`http://localhost:5000${img.image_path}`}
                    alt="Complaint"
                    className="w-full h-64 object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Timeline</h2>

          {updates.length === 0 ? (
            <p className="text-gray-500">No updates yet.</p>
          ) : (
            <div className="space-y-4">
              {updates.map((update) => (
                <div
                  key={update.update_id}
                  className="border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded"
                >
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-1">
                    <p className="font-semibold text-gray-800">
                      {update.old_status} → {update.new_status}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(update.created_at).toLocaleString()}
                    </p>
                  </div>

                  <p className="text-gray-700 mb-1">{update.update_message}</p>

                  <p className="text-sm text-gray-500">
                    Updated by: {update.updated_by_name} ({update.updated_by_role})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ComplaintDetails;