import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

function LocationClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [image, setImage] = useState(null);

 const [formData, setFormData] = useState({
  title: "",
  description: "",
  location: "",
  cover_image: "",
  start_datetime: "",
  end_datetime: "",
  status: "Published",
  latitude: "",
  longitude: "",
});

  const [editingEventId, setEditingEventId] = useState(null);

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch events");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        await fetchEvents();
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

const resetForm = () => {
  setFormData({
    title: "",
    description: "",
    location: "",
    cover_image: "",
    start_datetime: "",
    end_datetime: "",
    status: "Published",
    latitude: "",
    longitude: "",
  });
  setImage(null);
  setEditingEventId(null);
};

 const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    setActionLoading(true);
    setError("");

    let imagePath = formData.cover_image;

    // 1) ارفع الصورة أولاً إذا اختار المستخدم صورة
    if (image) {
      const imageData = new FormData();
      imageData.append("image", image);

      const uploadRes = await api.post("/events/upload-image", imageData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      imagePath = uploadRes.data.image_path;
    }

    const payload = {
      ...formData,
      cover_image: imagePath,
    };

    // 2) أنشئ أو عدل الفعالية
    if (editingEventId) {
      await api.put(`/events/${editingEventId}`, payload);
    } else {
      await api.post("/events/create", payload);
    }

    await fetchEvents();
    resetForm();
  } catch (err) {
    setError(err.response?.data?.message || "Failed to save event");
  } finally {
    setActionLoading(false);
  }
};

 const handleEdit = (event) => {
  setEditingEventId(event.event_id);
  setFormData({
    title: event.title || "",
    description: event.description || "",
    location: event.location || "",
    cover_image: event.cover_image || "",
    start_datetime: formatForInput(event.start_datetime),
    end_datetime: formatForInput(event.end_datetime),
    status: event.status || "Published",
    latitude: event.latitude || "",
    longitude: event.longitude || "",
  });
};

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm("Are you sure you want to delete this event?");
    if (!confirmed) return;

    try {
      setActionLoading(true);
      await api.delete(`/events/${eventId}`);
      await fetchEvents();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete event");
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewParticipants = async (eventId) => {
    try {
      const response = await api.get(`/events/${eventId}/participants`);

      setParticipants((prev) => ({
        ...prev,
        [eventId]: response.data.participants || [],
      }));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to fetch participants");
    }
  };

  const formatForInput = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const pad = (n) => String(n).padStart(2, "0");

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
      date.getDate()
    )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };
  const handleImageChange = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  // ✅ تحقق من النوع
  const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];

  if (!allowedTypes.includes(file.type)) {
    alert("Only JPG, JPEG, PNG images are allowed");
    return;
  }

  // ✅ تحقق من الحجم (2MB)
  const maxSize = 10 * 1024 * 1024;

  if (file.size > maxSize) {
    alert("Image size must be less than 10MB");
    return;
  }

  setImage(file);
};
const mapPosition =
  formData.latitude && formData.longitude
    ? [Number(formData.latitude), Number(formData.longitude)]
    : [33.8938, 35.5018];

const handleLocationSelect = (lat, lng) => {
  setFormData((prev) => ({
    ...prev,
    latitude: lat,
    longitude: lng,
  }));
};
const handleUseCurrentLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      setFormData((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
      }));
    },
    (error) => {
      alert("Unable to retrieve your location");
      console.error(error);
    }
  );
};

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Manage Events</h1>

        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">
            {editingEventId ? "Edit Event" : "Create Event"}
          </h2>

          {error && <p className="text-red-600 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              name="title"
              placeholder="Title"
              className="border p-3 rounded"
              value={formData.title}
              onChange={handleChange}
              required
            />

           <input
           type="text"
           name="location"
           placeholder="Location"
           className="border p-3 rounded"
           value={formData.location}
           onChange={handleChange}
           />

{/* Map Location Picker */}
<div className="md:col-span-2 mt-3">
  <label className="block text-sm font-medium mb-2">
    Select Event Location on Map
  </label>

  <div className="h-72 rounded-xl overflow-hidden border border-gray-200">
    <MapContainer center={mapPosition} zoom={13} className="h-full w-full">
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <LocationClickHandler onSelect={handleLocationSelect} />

      {formData.latitude && formData.longitude && (
        <Marker
          position={[
            Number(formData.latitude),
            Number(formData.longitude),
          ]}
        />
      )}
    </MapContainer>
  </div>

  <p className="text-sm text-gray-500 mt-2">
    Click on the map to select event location
  </p>
  <button
  type="button"
  onClick={handleUseCurrentLocation}
  className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
>
  📍 Use my current location
</button>

  {formData.latitude && formData.longitude && (
    <div className="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">
      Selected: {Number(formData.latitude).toFixed(6)},{" "}
      {Number(formData.longitude).toFixed(6)}
    </div>
  )}
</div>
            

           <div className="md:col-span-2">
  <label className="block text-sm font-medium mb-1">Event Cover Image</label>
  <input
  type="file"
  accept="image/png, image/jpeg"
  className="border p-3 rounded w-full"
  onChange={handleImageChange}
/>
</div>

            <textarea
              name="description"
              placeholder="Description"
              className="border p-3 rounded md:col-span-2"
              value={formData.description}
              onChange={handleChange}
            />

            <div>
              <label className="block text-sm font-medium mb-1">Start Date & Time</label>
              <input
                type="datetime-local"
                name="start_datetime"
                className="border p-3 rounded w-full"
                value={formData.start_datetime}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">End Date & Time</label>
              <input
                type="datetime-local"
                name="end_datetime"
                className="border p-3 rounded w-full"
                value={formData.end_datetime}
                onChange={handleChange}
              />
            </div>

            <select
              name="status"
              className="border p-3 rounded md:col-span-2"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={actionLoading}
                className="bg-blue-600 text-white px-5 py-3 rounded"
              >
                {editingEventId ? "Update Event" : "Create Event"}
              </button>

              {editingEventId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 text-white px-5 py-3 rounded"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {loading && <p>Loading events...</p>}

        {!loading && events.length === 0 && (
          <div className="bg-white rounded-xl shadow p-6">
            <p>No events found.</p>
          </div>
        )}

        <div className="grid gap-4">
          {events.map((event) => (
  <div key={event.event_id} className="bg-white rounded-xl shadow p-6">
    {event.cover_image && (
      <img
        src={`http://localhost:5000${event.cover_image}`}
        alt={event.title}
       className="w-full h-56 object-cover rounded-xl mb-4 border"
      />
    )}

    <div className="flex flex-col lg:flex-row lg:justify-between gap-6">
      <div className="flex-1">
        <h2 className="text-2xl font-semibold mb-2">{event.title}</h2>
        <p className="text-gray-700 mb-3">{event.description || "-"}</p>

                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Location:</strong> {event.location || "-"}</p>
                    <p>
                      <strong>Status:</strong>{" "}
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          event.status === "Published"
                            ? "bg-green-100 text-green-700"
                            : event.status === "Draft"
                            ? "bg-yellow-100 text-yellow-700"
                            : event.status === "Cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {event.status}
                      </span>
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
                    <p><strong>Created By:</strong> {event.created_by_name || "-"}</p>
                  </div>
                </div>

                <div className="w-full lg:w-72 space-y-3">
                  <button
                    onClick={() => handleEdit(event)}
                    disabled={actionLoading}
                    className="w-full bg-yellow-500 text-white px-4 py-2 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(event.event_id)}
                    disabled={actionLoading}
                    className="w-full bg-red-600 text-white px-4 py-2 rounded"
                  >
                    Delete
                  </button>

                  <button
                    onClick={() => handleViewParticipants(event.event_id)}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded"
                  >
                    View Participants
                  </button>
                </div>
              </div>

              {participants[event.event_id] && (
                <div className="mt-6 border-t pt-4">
                  <h3 className="text-lg font-semibold mb-3">Participants</h3>

                  {participants[event.event_id].length === 0 ? (
                    <p className="text-gray-500">No participants yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {participants[event.event_id].map((participant) => (
                        <div
                          key={participant.rsvp_id}
                          className="bg-gray-50 rounded p-3 border"
                        >
                          <p><strong>Name:</strong> {participant.full_name}</p>
                          <p><strong>Email:</strong> {participant.email}</p>
                          <p><strong>Phone:</strong> {participant.phone || "-"}</p>
                          <p><strong>Response:</strong> {participant.response}</p>
                          <p>
                            <strong>Responded At:</strong>{" "}
                            {new Date(participant.responded_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ManageEvents;