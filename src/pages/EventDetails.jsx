import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";
import EmptyState from "../components/EmptyState";

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [myRsvps, setMyRsvps] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  const currentRsvp = useMemo(() => {
    const found = myRsvps.find((item) => Number(item.event_id) === Number(id));
    return found?.response || "";
  }, [myRsvps, id]);

  const fetchEventDetails = async () => {
    const response = await api.get(`/events/${id}`);
    return response.data.event || null;
  };

  const fetchMyRsvps = async () => {
    try {
      const response = await api.get("/events/my-rsvps");
      return response.data.rsvps || [];
    } catch {
      return [];
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/events/${id}/comments`);
      setComments(response.data.comments || []);
    } catch (err) {
      console.log("Failed to load comments");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [eventData, rsvpData] = await Promise.all([
          fetchEventDetails(),
          fetchMyRsvps(),
        ]);

        setEvent(eventData);
        setMyRsvps(rsvpData);
        await fetchComments();
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load event details");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleRsvp = async (responseValue) => {
    if (!responseValue) return;

    try {
      setActionLoading(true);

      await api.post(`/events/${id}/rsvp`, {
        response: responseValue,
      });

      setMyRsvps((prev) => {
        const existing = prev.find((item) => Number(item.event_id) === Number(id));

        if (existing) {
          return prev.map((item) =>
            Number(item.event_id) === Number(id)
              ? { ...item, response: responseValue }
              : item
          );
        }

        return [...prev, { event_id: Number(id), response: responseValue }];
      });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit RSVP");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setCommentLoading(true);

      await api.post(`/events/${id}/comments`, {
        comment: newComment,
      });

      setNewComment("");
      await fetchComments();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add comment");
    } finally {
      setCommentLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Published":
        return "bg-green-100 text-green-700";
      case "Draft":
        return "bg-yellow-100 text-yellow-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getRsvpBadgeStyle = (response) => {
    switch (response) {
      case "Attend":
        return "bg-green-100 text-green-700";
      case "Interested":
        return "bg-yellow-100 text-yellow-700";
      case "Not Attending":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getRsvpButtonClass = (value) => {
    const isActive = currentRsvp === value;

    if (value === "Attend") {
      return isActive
        ? "bg-green-600 text-white border-green-600"
        : "bg-white text-green-700 border-green-300 hover:bg-green-50";
    }

    if (value === "Interested") {
      return isActive
        ? "bg-yellow-500 text-white border-yellow-500"
        : "bg-white text-yellow-700 border-yellow-300 hover:bg-yellow-50";
    }

    return isActive
      ? "bg-red-600 text-white border-red-600"
      : "bg-white text-red-700 border-red-300 hover:bg-red-50";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <LoadingSpinner text="Loading event details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-5xl mx-auto p-6">
          <AlertMessage type="error" message={error} />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-5xl mx-auto p-6">
          <EmptyState
            title="Event not found"
            description="The event you are looking for does not exist."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6">
        <div className="mb-4">
          <Link
            to="/events"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to Events
          </Link>
        </div>

        <PageHeader
          title="Event Details"
          subtitle="View full information, RSVP, and comments for this event."
        />

        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 mb-6">
          {event.cover_image && (
            <img
              src={`http://localhost:5000${event.cover_image}`}
              alt={event.title}
              className="w-full h-72 object-cover rounded-xl mb-6"
            />
          )}

          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-5">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{event.title}</h1>
              <p className="text-gray-500 mt-2">
                Created by: {event.created_by_name || "-"}
              </p>
            </div>

            <span
              className={`px-4 py-2 rounded-full text-sm font-medium self-start ${getStatusStyle(
                event.status
              )}`}
            >
              {event.status}
            </span>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Description
            </h2>
            <p className="text-gray-700 leading-7">
              {event.description || "No description available."}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700 mb-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="font-semibold mb-1">Location</p>
              <p>{event.location || "-"}</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="font-semibold mb-1">Start Date & Time</p>
              <p>
                {event.start_datetime
                  ? new Date(event.start_datetime).toLocaleString()
                  : "-"}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="font-semibold mb-1">End Date & Time</p>
              <p>
                {event.end_datetime
                  ? new Date(event.end_datetime).toLocaleString()
                  : "-"}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="font-semibold mb-1">Created At</p>
              <p>
                {event.created_at
                  ? new Date(event.created_at).toLocaleString()
                  : "-"}
              </p>
            </div>
          </div>
          {event.latitude && event.longitude && (
  <div className="mt-6">
    <a
      href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg transition font-medium"
    >
      📍 Open in Maps
    </a>
  </div>
)}
{event.latitude && event.longitude && (
  <div className="mt-4 bg-gray-50 p-3 rounded-lg text-sm text-gray-600">
    Location coordinates:{" "}
    {Number(event.latitude).toFixed(6)},{" "}
    {Number(event.longitude).toFixed(6)}
  </div>
)}

          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Your RSVP</h2>

            <div className="mb-4">
              {currentRsvp ? (
                <span
                  className={`px-3 py-2 rounded-full text-sm font-medium ${getRsvpBadgeStyle(
                    currentRsvp
                  )}`}
                >
                  Your response: {currentRsvp}
                </span>
              ) : (
                <span className="px-3 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
                  No RSVP yet
                </span>
              )}
            </div>

            {event.status === "Published" ? (
              <>
                <p className="text-sm font-medium text-gray-700 mb-3">
                  Choose your response
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleRsvp("Attend")}
                    className={`px-4 py-2 rounded-lg border transition font-medium disabled:opacity-60 ${getRsvpButtonClass(
                      "Attend"
                    )}`}
                  >
                    Attend
                  </button>

                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleRsvp("Interested")}
                    className={`px-4 py-2 rounded-lg border transition font-medium disabled:opacity-60 ${getRsvpButtonClass(
                      "Interested"
                    )}`}
                  >
                    Interested
                  </button>

                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleRsvp("Not Attending")}
                    className={`px-4 py-2 rounded-lg border transition font-medium disabled:opacity-60 ${getRsvpButtonClass(
                      "Not Attending"
                    )}`}
                  >
                    Not Attending
                  </button>
                </div>

                {actionLoading && (
                  <p className="text-sm text-gray-500 mt-3">
                    Saving your response...
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-500">
                RSVP is not available for this event.
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Comments</h2>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Write a comment..."
              className="flex-1 border border-gray-200 p-3 rounded-lg"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />

            <button
              type="button"
              onClick={handleAddComment}
              disabled={commentLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-lg transition disabled:opacity-60"
            >
              {commentLoading ? "Posting..." : "Post"}
            </button>
          </div>

          <div className="space-y-3">
            {comments.length === 0 ? (
              <p className="text-gray-500">No comments yet.</p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.comment_id}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <p className="font-semibold text-gray-800">
                      {comment.full_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {comment.created_at
                        ? new Date(comment.created_at).toLocaleString()
                        : "-"}
                    </p>
                  </div>

                  <p className="text-gray-700">{comment.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;