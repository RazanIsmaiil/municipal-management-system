import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function StatCard({ icon, title, value, trend, iconBg }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-start justify-between mb-5">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
          <span className="text-xl">{icon}</span>
        </div>

        {trend && (
          <span className="text-sm font-semibold text-green-500">
            ↗ {trend}
          </span>
        )}
      </div>

      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-3xl font-extrabold text-slate-900">{value}</p>
    </div>
  );
}

function getStatusStyle(status) {
  switch (status) {
    case "Submitted":
      return {
        label: "NEW",
        color: "bg-orange-500",
        soft: "bg-orange-100",
        text: "text-orange-600",
      };
    case "In Progress":
    case "Assigned":
    case "In Review":
      return {
        label: "IN PROGRESS",
        color: "bg-blue-500",
        soft: "bg-blue-100",
        text: "text-blue-600",
      };
    case "Resolved":
      return {
        label: "RESOLVED",
        color: "bg-green-500",
        soft: "bg-green-100",
        text: "text-green-600",
      };
    case "Closed":
      return {
        label: "CLOSED",
        color: "bg-gray-400",
        soft: "bg-gray-100",
        text: "text-gray-500",
      };
    case "Rejected":
      return {
        label: "REJECTED",
        color: "bg-red-500",
        soft: "bg-red-100",
        text: "text-red-600",
      };
    default:
      return {
        label: status || "UNKNOWN",
        color: "bg-gray-400",
        soft: "bg-gray-100",
        text: "text-gray-500",
      };
  }
}

function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await api.get("/dashboard/stats");
        setStats(response.data.stats);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch dashboard stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const totalComplaints = Number(stats?.total_complaints || 0);
  const totalEvents = Number(stats?.total_events || 0);

  const totalStatusCount = useMemo(() => {
    return (
      stats?.complaints_by_status?.reduce(
        (sum, item) => sum + Number(item.count || 0),
        0
      ) || 0
    );
  }, [stats]);

  const pendingActions = useMemo(() => {
    if (!stats?.complaints_by_status) return 0;

    return stats.complaints_by_status
      .filter((item) =>
        ["Submitted", "In Review", "Assigned", "In Progress"].includes(item.status)
      )
      .reduce((sum, item) => sum + Number(item.count || 0), 0);
  }, [stats]);

  const activeCitizens = useMemo(() => {
    if (!stats?.participants_per_event) return 0;

    return stats.participants_per_event.reduce(
      (sum, item) => sum + Number(item.participants_count || 0),
      0
    );
  }, [stats]);

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">
            Admin Statistics
          </h1>
          <p className="text-gray-500 mt-2">
            Overview of complaints, events, participants, and supervisor workload.
          </p>
        </div>

        {loading && <p>Loading statistics...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {stats && (
          <>
            <div className="grid md:grid-cols-4 gap-5 mb-6">
              <StatCard
                icon="📋"
                title="Total Complaints"
                value={totalComplaints.toLocaleString()}
                trend="12%"
                iconBg="bg-orange-100"
              />

              <StatCard
                icon="📌"
                title="Pending Actions"
                value={pendingActions.toLocaleString()}
                trend="5%"
                iconBg="bg-orange-100"
              />

              <StatCard
                icon="✅"
                title="Active Events"
                value={totalEvents.toLocaleString()}
                trend="8%"
                iconBg="bg-green-100"
              />

              <StatCard
                icon="👥"
                title="Event Participants"
                value={activeCitizens.toLocaleString()}
                trend="8%"
                iconBg="bg-blue-100"
              />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-slate-900">
                    Complaints by Status
                  </h2>

                  <span className="bg-gray-50 text-gray-500 px-3 py-2 rounded-lg text-sm">
                    Last 30 Days
                  </span>
                </div>

                {stats.complaints_by_status?.length ? (
                  <div className="space-y-5">
                    {stats.complaints_by_status.map((item, index) => {
                      const style = getStatusStyle(item.status);
                      const count = Number(item.count || 0);
                      const percent = totalStatusCount
                        ? Math.round((count / totalStatusCount) * 100)
                        : 0;

                      return (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-2">
                            <span
                              className={`text-xs font-bold px-2 py-1 rounded-full ${style.soft} ${style.text}`}
                            >
                              {style.label}
                            </span>

                            <span className={`text-sm font-bold ${style.text}`}>
                              {count} ({percent}%)
                            </span>
                          </div>

                          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${style.color}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500">No data available.</p>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Event Participation
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Participants per event
                    </p>
                  </div>

                  <span className="text-orange-600 text-sm font-semibold">
                    +8% since last month
                  </span>
                </div>

                {stats.participants_per_event?.length ? (
                  <div className="space-y-4">
                    {stats.participants_per_event.map((item) => {
                      const count = Number(item.participants_count || 0);
                      const max = Math.max(
                        ...stats.participants_per_event.map((e) =>
                          Number(e.participants_count || 0)
                        ),
                        1
                      );
                      const percent = Math.round((count / max) * 100);

                      return (
                        <div key={item.event_id}>
                          <div className="flex justify-between mb-2 text-sm">
                            <span className="font-medium text-gray-700 truncate max-w-[260px]">
                              {item.title}
                            </span>
                            <span className="font-bold text-slate-800">
                              {count}
                            </span>
                          </div>

                          <div className="h-2.5 bg-orange-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-orange-500 rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500">No event participation data.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
              <h2 className="text-lg font-bold text-slate-900 mb-5">
                Complaints per Supervisor
              </h2>

              {stats.complaints_per_supervisor?.length ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {stats.complaints_per_supervisor.map((item) => (
                    <div
                      key={item.supervisor_id}
                      className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">
                          {item.supervisor_name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Assigned complaints
                        </p>
                      </div>

                      <span className="text-2xl font-extrabold text-orange-600">
                        {item.assigned_complaints_count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No supervisor assignment data.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminStats;