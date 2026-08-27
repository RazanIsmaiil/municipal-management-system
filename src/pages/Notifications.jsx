import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBell,
  FaClipboardCheck,
  FaTasks,
  FaUserCog,
  FaCalendarAlt,
  FaCogs,
} from "react-icons/fa";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import AlertMessage from "../components/AlertMessage";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.is_read).length;
  }, [notifications]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications/my");
      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((item) =>
          item.notification_id === id
            ? { ...item, is_read: 1 }
            : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark notification as read");
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await markAsRead(notification.notification_id);
    }

    if (notification.complaint_id) {
      navigate(`/complaints/${notification.complaint_id}`);
      return;
    }

 if (notification.event_id) {
  navigate(`/events/${notification.event_id}`);
  return;
}
  };

  const getNotificationUI = (notification) => {
    const title = (notification.title || "").toLowerCase();
    const message = (notification.message || "").toLowerCase();

    if (title.includes("complaint submitted") || message.includes("new complaint")) {
      return {
        icon: <FaBell className="text-blue-600 text-xl" />,
        border: "border-blue-500",
        bg: "bg-blue-50",
        badge: "bg-blue-100 text-blue-700",
      };
    }

    if (title.includes("status updated") || message.includes("status")) {
      return {
        icon: <FaClipboardCheck className="text-green-600 text-xl" />,
        border: "border-green-500",
        bg: "bg-green-50",
        badge: "bg-green-100 text-green-700",
      };
    }

    if (title.includes("assigned") || title.includes("reassigned")) {
      return {
        icon: <FaUserCog className="text-purple-600 text-xl" />,
        border: "border-purple-500",
        bg: "bg-purple-50",
        badge: "bg-purple-100 text-purple-700",
      };
    }

    if (title.includes("event")) {
      return {
        icon: <FaCalendarAlt className="text-orange-600 text-xl" />,
        border: "border-orange-500",
        bg: "bg-orange-50",
        badge: "bg-orange-100 text-orange-700",
      };
    }

    if (notification.type === "system") {
      return {
        icon: <FaCogs className="text-gray-600 text-xl" />,
        border: "border-gray-400",
        bg: "bg-gray-50",
        badge: "bg-gray-200 text-gray-700",
      };
    }

    return {
      icon: <FaTasks className="text-indigo-600 text-xl" />,
      border: "border-indigo-500",
      bg: "bg-indigo-50",
      badge: "bg-indigo-100 text-indigo-700",
    };
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6">
        <PageHeader
          title="Notifications"
          subtitle="Stay updated with complaint and event activity."
        />

        <div className="flex justify-between items-center mb-6">
          <div />
          <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
            Unread: {unreadCount}
          </span>
        </div>

        {loading && <LoadingSpinner text="Loading notifications..." />}

        {!loading && error && <AlertMessage type="error" message={error} />}

        {!loading && !error && notifications.length === 0 && (
          <EmptyState
            title="No notifications found"
            description="You do not have any notifications yet."
          />
        )}

        {!loading && !error && notifications.length > 0 && (
          <div className="space-y-4">
            {notifications.map((notification) => {
              const ui = getNotificationUI(notification);
              const isClickable = notification.complaint_id || notification.event_id;

              return (
                <div
                  key={notification.notification_id}
                  onClick={() => isClickable && handleNotificationClick(notification)}
                  className={`rounded-2xl shadow p-5 border-l-4 transition ${
                    notification.is_read ? "bg-white border-gray-300" : `${ui.bg} ${ui.border}`
                  } ${isClickable ? "cursor-pointer hover:shadow-lg" : ""}`}
                >
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                    <div className="flex gap-4 flex-1">
                      <div className="mt-1">{ui.icon}</div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <h2 className="text-lg font-semibold text-gray-800">
                            {notification.title || "Notification"}
                          </h2>

                          {!notification.is_read && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                              New
                            </span>
                          )}

                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${ui.badge}`}>
                            {notification.type || "system"}
                          </span>
                        </div>

                        <p className="text-gray-700 mb-3">{notification.message}</p>

                        <div className="text-sm text-gray-500 space-y-1">
                          <p>
                            <strong>Date:</strong>{" "}
                            {notification.created_at
                              ? new Date(notification.created_at).toLocaleString()
                              : "-"}
                          </p>

                          {notification.complaint_id && (
                            <p>
                              <strong>Complaint ID:</strong> {notification.complaint_id}
                            </p>
                          )}

                          {notification.event_id && (
                            <p>
                              <strong>Event ID:</strong> {notification.event_id}
                            </p>
                          )}

                          {isClickable && (
                            <p className="text-blue-600 font-medium pt-1">
                              Click to open details
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {!notification.is_read && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification.notification_id);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition self-start"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;