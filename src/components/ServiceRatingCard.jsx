import { useState } from "react";
import api from "../api/axios";
import AlertMessage from "./AlertMessage";

function ServiceRatingCard({ complaintId, existingRating, onRatingSubmitted }) {
  const [rating, setRating] = useState(existingRating || 0);
  const [feedback, setFeedback] = useState("");
  const [hovered, setHovered] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async () => {
    if (!rating) {
      setError("Please select a rating first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post(`/complaints/${complaintId}/rate`, {
        service_rating: rating,
        feedback,
      });

      setSuccess("Feedback submitted successfully.");

      if (onRatingSubmitted) {
        onRatingSubmitted(rating, feedback);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6 border border-red-100">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-red-500 text-2xl">★</span>
        <h2 className="text-2xl font-bold text-slate-800">Rate this Resolution</h2>
      </div>

      <p className="text-gray-600 mb-5">
        How satisfied are you with the way this complaint was handled?
      </p>

      <AlertMessage type="error" message={error} />
      <AlertMessage type="success" message={success} />

      <div className="flex gap-2 mb-6">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= (hovered || rating);

          return (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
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
        onClick={handleSubmit}
        disabled={loading}
        className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition disabled:opacity-60"
      >
        {loading ? "Submitting..." : "Submit Feedback"}
      </button>
    </div>
  );
}

export default ServiceRatingCard;