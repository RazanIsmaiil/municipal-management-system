import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { useEffect, useState } from "react";
import api from "../api/axios";

function DashboardCard({ title, description, to }) {
  return (
    <Link
      to={to}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6 hover:shadow-lg transition border border-gray-100 dark:border-gray-700"
    >
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
        {title}
      </h2>
      <p className="text-gray-600 dark:text-gray-300">{description}</p>
    </Link>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [recentComplaints, setRecentComplaints] = useState([]);
const [events, setEvents] = useState([]);
useEffect(() => {
  const fetchDashboardData = async () => {
    try {

      const complaintsRes = await api.get("/complaints/my");

      setRecentComplaints(
        complaintsRes.data.complaints?.slice(0, 5) || []
      );

      const eventsRes = await api.get("/events");

      setEvents(
        eventsRes.data.events?.slice(0, 3) || []
      );

    } catch (error) {
      console.log(error);
    }
  };

  if (user?.role === "citizen") {
    fetchDashboardData();
  }
}, [user]);

  return (
    <div className="min-h-screen bg-orange-50 dark:bg-gray-900">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <div className="dark:text-white">
          <PageHeader
            title="Dashboard"
            subtitle={`Welcome back, ${user?.name} (${user?.role})`}
          />
        </div>

        {user?.role === "citizen" && (
  <>
    <div className="grid md:grid-cols-4 gap-5 mb-8">

      <div className="bg-white rounded-2xl shadow p-5 border border-orange-100">
        <p className="text-gray-500 text-sm mb-2">
          Total Complaints
        </p>

        <h2 className="text-3xl font-bold text-gray-800">
          24
        </h2>

        <p className="text-green-600 text-sm mt-2">
          +2 this month
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow p-5 border border-orange-100">
        <p className="text-gray-500 text-sm mb-2">
          Open
        </p>

        <h2 className="text-3xl font-bold text-orange-600">
          5
        </h2>

        <p className="text-gray-400 text-sm mt-2">
          Awaiting review
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow p-5 border border-orange-100">
        <p className="text-gray-500 text-sm mb-2">
          In Progress
        </p>

        <h2 className="text-3xl font-bold text-blue-600">
          8
        </h2>

        <p className="text-gray-400 text-sm mt-2">
          Being handled
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow p-5 border border-orange-100">
        <p className="text-gray-500 text-sm mb-2">
          Resolved
        </p>

        <h2 className="text-3xl font-bold text-green-600">
          11
        </h2>

        <p className="text-gray-400 text-sm mt-2">
          Success rate 45%
        </p>
      </div>

    </div>

   
    <div className="bg-white rounded-2xl shadow p-6 mt-8">

  <div className="flex justify-between items-center mb-5">
    <h2 className="text-2xl font-bold">
      Recent Complaints
    </h2>

    <Link
      to="/my-complaints"
      className="text-orange-600 font-medium"
    >
      View All
    </Link>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full">

      <thead>
        <tr className="text-left border-b text-gray-500 text-sm">
          <th className="pb-3">Tracking Code</th>
          <th className="pb-3">Category</th>
          <th className="pb-3">Status</th>
          <th className="pb-3">Date</th>
          <th className="pb-3">Action</th>
        </tr>
      </thead>

      <tbody>
        {recentComplaints.map((complaint) => (
          <tr
            key={complaint.complaint_id}
            className="border-b hover:bg-orange-50 transition"
          >

            <td className="py-4 font-medium text-orange-700">
              #{complaint.complaint_id}
            </td>

            <td>
              {complaint.category_name}
            </td>

            <td>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold
                ${
                  complaint.status === "resolved"
                    ? "bg-green-100 text-green-700"
                    : complaint.status === "in_progress"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {complaint.status}
              </span>
            </td>

            <td>
              {new Date(
                complaint.created_at
              ).toLocaleDateString()}
            </td>

            <td>
              <Link
                to={`/complaints/${complaint.complaint_id}`}
                className="text-orange-600 hover:underline"
              >
                View
              </Link>
            </td>

          </tr>
        ))}
      </tbody>

    </table>
  </div>
</div>
<div className="mt-8">

  <div className="flex justify-between items-center mb-5">
    <h2 className="text-2xl font-bold">
      Upcoming Events
    </h2>

    <Link
      to="/events"
      className="text-orange-600 font-medium"
    >
      View All
    </Link>
  </div>

  <div className="grid md:grid-cols-3 gap-5">

    {events.map((event) => (

      <div
        key={event.event_id}
        className="bg-white rounded-2xl shadow p-5 border border-orange-100"
      >

        {event.image && (
          <img
            src={`http://localhost:5000${event.image}`}
            alt={event.title}
            className="w-full h-44 object-cover rounded-xl mb-4"
          />
        )}

        <h3 className="text-lg font-bold mb-2">
          {event.title}
        </h3>

        <p className="text-gray-500 text-sm mb-3">
          {new Date(
            event.event_date
          ).toLocaleDateString()}
        </p>

        <p className="text-gray-600 line-clamp-3 mb-4">
          {event.description}
        </p>

        <Link
          to={`/events/${event.event_id}`}
          className="inline-block bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition"
        >
          View Event
        </Link>

      </div>

    ))}

  </div>
</div>
  </>
)}

        {user?.role === "admin" && (
          <div className="grid md:grid-cols-3 gap-4">
            <DashboardCard
              title="Dashboard Stats"
              description="View system statistics and key numbers."
              to="/admin/stats"
            />
            <DashboardCard
              title="Manage Complaints"
              description="Review complaints and update their workflow."
              to="/admin/complaints"
            />
            <DashboardCard
              title="Manage Events"
              description="Create, update, and manage municipal events."
              to="/admin/events"
            />
          </div>
        )}

        {user?.role === "supervisor" && (
          <div className="grid md:grid-cols-2 gap-4">
            <DashboardCard
              title="Assigned Complaints"
              description="Review complaints assigned to you."
              to="/supervisor/assigned-complaints"
            />
            <DashboardCard
              title="Notifications"
              description="See your latest assignment and status alerts."
              to="/notifications"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;