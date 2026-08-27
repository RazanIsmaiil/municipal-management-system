import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";


function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.is_read).length;
  }, [notifications]);

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications/my");
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Failed to fetch notifications");
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinkClass =
    "text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400 transition font-medium";

  return (
    <nav className="bg-white/95 dark:bg-gray-900/95 backdrop-blur shadow-sm border-b border-gray-100 dark:border-gray-700 px-6 py-4 flex justify-between items-center flex-wrap gap-4">
      <div className="flex items-center gap-5 flex-wrap">
        <Link
          to="/dashboard"
          className="font-bold text-2xl text-orange-700 dark:text-orange-400"
        >
          Municipal System
        </Link>

        {user?.role === "citizen" && (
          <>
            <Link to="/create-complaint" className={navLinkClass}>
              Create Complaint
            </Link>

            <Link to="/my-complaints" className={navLinkClass}>
              My Complaints
            </Link>
              <Link to="/citizen-requests" className={navLinkClass}>
  Citizen Requests
</Link>
<Link to="/directory" className={navLinkClass}>
  Directory
</Link>
<Link to="/marketplace" className={navLinkClass}>
  Marketplace
</Link>
            <Link to="/events" className={navLinkClass}>
              Events
            </Link>
           
            <Link to="/notifications" className={`${navLinkClass} relative`}>
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 inline-flex items-center justify-center bg-red-600 text-white text-xs rounded-full min-w-[20px] h-5 px-1">
                  {unreadCount}
                </span>
              )}
            </Link>
          

            <Link to="/profile" className={navLinkClass}>
              Profile
            </Link>
          </>
        )}

        {user?.role === "admin" && (
          <>
            <Link to="/admin/users" className={navLinkClass}>
              Users
            </Link>

            <Link to="/admin/stats" className={navLinkClass}>
              Statistics
            </Link>

            <Link to="/admin/complaints" className={navLinkClass}>
              Complaints
            </Link>

            <Link to="/admin/events" className={navLinkClass}>
              Events
            </Link>

            <Link to="/notifications" className={`${navLinkClass} relative`}>
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 inline-flex items-center justify-center bg-red-600 text-white text-xs rounded-full min-w-[20px] h-5 px-1">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link to="/profile" className={navLinkClass}>
              Profile
            </Link>
          </>
        )}

        {user?.role === "supervisor" && (
          <>
            <Link to="/supervisor/assigned-complaints" className={navLinkClass}>
              Assigned Complaints
            </Link>

            <Link to="/notifications" className={`${navLinkClass} relative`}>
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 inline-flex items-center justify-center bg-red-600 text-white text-xs rounded-full min-w-[20px] h-5 px-1">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link to="/profile" className={navLinkClass}>
              Profile
            </Link>
          </>
        )}
      </div>

      <div className="flex items-center gap-4 flex-wrap">
       <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-full border border-gray-200 dark:border-gray-700">

 <img
  src={
  user?.profile_image
    ? `http://localhost:5000/${
        user.profile_image.startsWith("/")
          ? user.profile_image.slice(1)
          : user.profile_image
      }`
    : `https://ui-avatars.com/api/?name=${user?.name}`
}
  alt={user?.name}
  className="w-10 h-10 rounded-full object-cover border-2 border-orange-500"
/>

  <div className="flex flex-col leading-tight">
    <span className="text-sm font-semibold text-gray-800 dark:text-white">
      {user?.name}
    </span>

    <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
      {user?.role}
    </span>
  </div>

</div>

        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;