import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import AlertMessage from "../components/AlertMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";

function getStatusBadge(status) {
  switch (status) {
    case "Submitted":
      return "bg-yellow-100 text-yellow-700";
    case "In Review":
      return "bg-blue-100 text-blue-700";
    case "Assigned":
      return "bg-indigo-100 text-indigo-700";
    case "In Progress":
      return "bg-cyan-100 text-cyan-700";
    case "Resolved":
      return "bg-green-100 text-green-700";
    case "Closed":
      return "bg-gray-100 text-gray-700";
    case "Rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getStatusLabel(status) {
  return status || "Unknown";
}

function isWithinDateRange(submittedAt, range) {
  if (!range || range === "all") return true;

  const complaintDate = new Date(submittedAt);
  const now = new Date();

  if (range === "7") {
    const past = new Date();
    past.setDate(now.getDate() - 7);
    return complaintDate >= past;
  }

  if (range === "30") {
    const past = new Date();
    past.setDate(now.getDate() - 30);
    return complaintDate >= past;
  }

  if (range === "90") {
    const past = new Date();
    past.setDate(now.getDate() - 90);
    return complaintDate >= past;
  }

  return true;
}

function ManageComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("30");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/complaints");
      setComplaints(response.data.complaints || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const categoryOptions = useMemo(() => {
    const values = [...new Set(complaints.map((c) => c.category_name).filter(Boolean))];
    return values;
  }, [complaints]);

  const statusOptions = useMemo(() => {
    const values = [...new Set(complaints.map((c) => c.status).filter(Boolean))];
    return values;
  }, [complaints]);

  const assigneeOptions = useMemo(() => {
    const values = [...new Set(complaints.map((c) => c.supervisor_name).filter(Boolean))];
    return values;
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesCategory =
        categoryFilter === "all" || complaint.category_name === categoryFilter;

      const matchesStatus =
        statusFilter === "all" || complaint.status === statusFilter;

      const matchesAssignee =
        assigneeFilter === "all"
          ? true
          : assigneeFilter === "unassigned"
          ? !complaint.supervisor_name
          : complaint.supervisor_name === assigneeFilter;

      const matchesDateRange = isWithinDateRange(
        complaint.submitted_at,
        dateRangeFilter
      );

      return (
        matchesCategory &&
        matchesStatus &&
        matchesAssignee &&
        matchesDateRange
      );
    });
  }, [
    complaints,
    categoryFilter,
    statusFilter,
    assigneeFilter,
    dateRangeFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredComplaints.length / pageSize)
  );

  const paginatedComplaints = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredComplaints.slice(start, start + pageSize);
  }, [filteredComplaints, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, statusFilter, assigneeFilter, dateRangeFilter]);

  const clearAllFilters = () => {
    setCategoryFilter("all");
    setStatusFilter("all");
    setAssigneeFilter("all");
    setDateRangeFilter("30");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <LoadingSpinner text="Loading complaints..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <PageHeader
          title="Manage Complaints"
          subtitle="Review complaints, filter them, and open each case for management."
        />

        <AlertMessage type="error" message={error} />

        <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">
          {/* Filters */}
          <div className="p-6 border-b border-gray-100">
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Complaint Type
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Statuses</option>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Assignee
                </label>
                <select
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Assignees</option>
                  <option value="unassigned">Unassigned</option>
                  {assigneeOptions.map((assignee) => (
                    <option key={assignee} value={assignee}>
                      {assignee}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Date Range
                </label>
                <select
                  value={dateRangeFilter}
                  onChange={(e) => setDateRangeFilter(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="30">Last 30 Days</option>
                  <option value="7">Last 7 Days</option>
                  <option value="90">Last 90 Days</option>
                  <option value="all">All Time</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-red-600 hover:text-red-700 font-medium"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Table */}
          {filteredComplaints.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No complaints found"
                description="No complaints match the selected filters."
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                  <thead className="bg-gray-50">
                    <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-6 py-4 font-semibold">Case ID</th>
                      <th className="px-6 py-4 font-semibold">Submission Date</th>
                      <th className="px-6 py-4 font-semibold">Complaint Type</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Assignee</th>
                      <th className="px-6 py-4 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedComplaints.map((complaint) => (
                      <tr
                        key={complaint.complaint_id}
                        className="border-t border-gray-100 hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-5 font-semibold text-gray-800">
                          #{complaint.complaint_id}
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-600">
                          <div>
                            {complaint.submitted_at
                              ? new Date(complaint.submitted_at).toLocaleDateString()
                              : "-"}
                          </div>
                          <div className="text-gray-400 mt-1">
                            {complaint.submitted_at
                              ? new Date(complaint.submitted_at).toLocaleTimeString()
                              : "-"}
                          </div>
                        </td>

                        <td className="px-6 py-5 text-gray-700">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            <span>{complaint.category_name || "-"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(
                              complaint.status
                            )}`}
                          >
                            {getStatusLabel(complaint.status)}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-gray-600">
                          {complaint.supervisor_name || "Unassigned"}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-center gap-3">
                            <button
  type="button"
  onClick={() => navigate(`/admin/complaints/${complaint.complaint_id}/manage`)}
  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
>
  Manage
</button>

                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/complaints/${complaint.complaint_id}`)
                              }
                              className="text-gray-400 hover:text-blue-600 transition"
                              title="View details"
                            >
                              ⓘ
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer / Pagination */}
              <div className="px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <p className="text-sm text-gray-500">
                  Showing {(currentPage - 1) * pageSize + 1} to{" "}
                  {Math.min(currentPage * pageSize, filteredComplaints.length)} of{" "}
                  {filteredComplaints.length} results
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="w-10 h-10 rounded-lg border border-gray-200 text-gray-500 disabled:opacity-40 hover:bg-gray-50 transition"
                  >
                    ‹
                  </button>

                  {Array.from({ length: totalPages })
                    .slice(0, 5)
                    .map((_, index) => {
                      const pageNumber = index + 1;
                      return (
                        <button
                          key={pageNumber}
                          type="button"
                          onClick={() => setCurrentPage(pageNumber)}
                          className={`w-10 h-10 rounded-lg text-sm font-medium transition ${
                            currentPage === pageNumber
                              ? "bg-red-600 text-white"
                              : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}

                  {totalPages > 5 && (
                    <span className="px-2 text-gray-400">...</span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 rounded-lg border border-gray-200 text-gray-500 disabled:opacity-40 hover:bg-gray-50 transition"
                  >
                    ›
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageComplaints;