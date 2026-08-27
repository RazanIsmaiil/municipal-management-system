import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

function CitizenEvents() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [myRsvps, setMyRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState({});
  const [newComment, setNewComment] = useState({});

  const rsvpMap = useMemo(() => {
    const map = {};
    myRsvps.forEach((item) => {
      map[item.event_id] = item.response;
    });
    return map;
  }, [myRsvps]);

  const fetchEvents = async () => {
    try {
      setError("");
      const response = await api.get("/events");
      setEvents(response.data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch events");
    }
  };

  const fetchMyRsvps = async () => {
    try {
      const response = await api.get("/events/my-rsvps");
      setMyRsvps(response.data.rsvps || []);
    } catch (err) {
      console.error("Failed to fetch RSVPs");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await Promise.all([fetchEvents(), fetchMyRsvps()]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleRsvp = async (eventId, responseValue) => {
    if (!responseValue) return;

    try {
      setActionLoadingId(eventId);

      await api.post(`/events/${eventId}/rsvp`, {
        response: responseValue,
      });

      setMyRsvps((prev) => {
        const existing = prev.find((item) => item.event_id === eventId);

        if (existing) {
          return prev.map((item) =>
            item.event_id === eventId
              ? { ...item, response: responseValue }
              : item
          );
        }

        return [...prev, { event_id: eventId, response: responseValue }];
      });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit RSVP");
    } finally {
      setActionLoadingId(null);
    }
  };

  const fetchComments = async (eventId) => {
    try {
      const res = await api.get(`/events/${eventId}/comments`);
      setComments((prev) => ({
        ...prev,
        [eventId]: res.data.comments || [],
      }));
    } catch (err) {
      console.log("Failed to load comments for event:", eventId);
    }
  };

  const handleToggleComments = async (eventId) => {
    const isOpen = showComments[eventId];

    setShowComments((prev) => ({
      ...prev,
      [eventId]: !isOpen,
    }));

    if (!isOpen && !comments[eventId]) {
      await fetchComments(eventId);
    }
  };

  const handleAddComment = async (eventId) => {
    if (!newComment[eventId]?.trim()) return;

    try {
      await api.post(`/events/${eventId}/comments`, {
        comment: newComment[eventId],
      });

      setNewComment((prev) => ({
        ...prev,
        [eventId]: "",
      }));

      await fetchComments(eventId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add comment");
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

  const getRsvpButtonClass = (eventId, value) => {
    const current = rsvpMap[eventId];
    const isActive = current === value;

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

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Events</h1>

        {loading && <p>Loading events...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && events.length === 0 && (
          <div className="bg-white rounded-xl shadow p-6">
            <p>No events available.</p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {events.map((event) => (
              <div
                key={event.event_id}
                className="bg-white rounded-2xl shadow p-6 border border-gray-100"
              >
                {event.cover_image && (
                  <img
                    src={`http://localhost:5000${event.cover_image}`}
                    alt={event.title}
                    className="w-full h-56 object-cover rounded-xl mb-4"
                  />
                )}

                <div className="flex justify-between items-start gap-4 mb-3">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    {event.title}
                  </h2>

                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusStyle(
                      event.status
                    )}`}
                  >
                    {event.status}
                  </span>
                </div>

                <p className="text-gray-700 mb-4">{event.description || "-"}</p>

                <div className="text-sm text-gray-600 space-y-2 mb-4">
                  <p>
                    <strong>Location:</strong> {event.location || "-"}
                  </p>
                  <p>
                    <strong>Start:</strong>{" "}
                    {event.start_datetime
                      ? new Date(event.start_datetime).toLocaleString()
                      : "-"}
                  </p>
                  <p>
                    <strong>End:</strong>{" "}
                    {event.end_datetime
                      ? new Date(event.end_datetime).toLocaleString()
                      : "-"}
                  </p>
                  <p>
                    <strong>Created By:</strong> {event.created_by_name || "-"}
                  </p>
                </div>

                <div className="mb-4">
                  {rsvpMap[event.event_id] ? (
                    <span
                      className={`px-3 py-2 rounded-full text-sm font-medium ${getRsvpBadgeStyle(
                        rsvpMap[event.event_id]
                      )}`}
                    >
                      Your response: {rsvpMap[event.event_id]}
                    </span>
                  ) : (
                    <span className="px-3 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
                      No RSVP yet
                    </span>
                  )}
                </div>

                <div className="mb-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/events/${event.event_id}`)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View Details
                  </button>
                </div>

                {event.status === "Published" ? (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-3">
                      Choose your response
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <button
                        type="button"
                        disabled={actionLoadingId === event.event_id}
                        onClick={() => handleRsvp(event.event_id, "Attend")}
                        className={`px-4 py-2 rounded-lg border transition font-medium disabled:opacity-60 ${getRsvpButtonClass(
                          event.event_id,
                          "Attend"
                        )}`}
                      >
                        Attend
                      </button>

                      <button
                        type="button"
                        disabled={actionLoadingId === event.event_id}
                        onClick={() => handleRsvp(event.event_id, "Interested")}
                        className={`px-4 py-2 rounded-lg border transition font-medium disabled:opacity-60 ${getRsvpButtonClass(
                          event.event_id,
                          "Interested"
                        )}`}
                      >
                        Interested
                      </button>

                      <button
                        type="button"
                        disabled={actionLoadingId === event.event_id}
                        onClick={() =>
                          handleRsvp(event.event_id, "Not Attending")
                        }
                        className={`px-4 py-2 rounded-lg border transition font-medium disabled:opacity-60 ${getRsvpButtonClass(
                          event.event_id,
                          "Not Attending"
                        )}`}
                      >
                        Not Attending
                      </button>
                    </div>

                    {actionLoadingId === event.event_id && (
                      <p className="text-sm text-gray-500 mt-3">
                        Saving your response...
                      </p>
                    )}

                    <div className="mt-4 border-t pt-4">
                      <button
                        type="button"
                        onClick={() => handleToggleComments(event.event_id)}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium mb-3"
                      >
                        {showComments[event.event_id]
                          ? "Hide Comments"
                          : "Show Comments"}
                      </button>

                      {showComments[event.event_id] && (
                        <>
                          <h4 className="font-semibold mb-2 text-gray-800">
                            Comments
                          </h4>

                          <div className="flex gap-2 mb-3">
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              className="flex-1 border p-2 rounded-lg"
                              value={newComment[event.event_id] || ""}
                              onChange={(e) =>
                                setNewComment((prev) => ({
                                  ...prev,
                                  [event.event_id]: e.target.value,
                                }))
                              }
                            />

                            <button
                              type="button"
                              onClick={() => handleAddComment(event.event_id)}
                              className="bg-blue-600 text-white px-4 rounded-lg"
                            >
                              Post
                            </button>
                          </div>

                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {(comments[event.event_id] || []).length === 0 ? (
                              <p className="text-sm text-gray-500">
                                No comments yet.
                              </p>
                            ) : (
                              (comments[event.event_id] || []).map((c) => (
                                <div
                                  key={c.comment_id}
                                  className="bg-gray-50 p-2 rounded-lg text-sm"
                                >
                                  <span className="font-semibold">
                                    {c.full_name}
                                  </span>
                                  <p className="text-gray-600">{c.comment}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    RSVP is not available for this event.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CitizenEvents;