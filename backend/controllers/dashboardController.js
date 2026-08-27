const db = require("../config/db");

// Get Dashboard Statistics
exports.getDashboardStats = (req, res) => {
  const stats = {};

  const totalComplaintsSql = `SELECT COUNT(*) AS total_complaints FROM complaints`;
  const complaintsByStatusSql = `
    SELECT status, COUNT(*) AS count
    FROM complaints
    GROUP BY status
  `;
  const totalEventsSql = `SELECT COUNT(*) AS total_events FROM events`;
  const participantsPerEventSql = `
    SELECT
      e.event_id,
      e.title,
      COUNT(er.rsvp_id) AS participants_count
    FROM events e
    LEFT JOIN event_rsvps er ON e.event_id = er.event_id
    GROUP BY e.event_id, e.title
    ORDER BY e.start_datetime ASC
  `;
  const complaintsPerSupervisorSql = `
    SELECT
      u.user_id AS supervisor_id,
      u.full_name AS supervisor_name,
      COUNT(c.complaint_id) AS assigned_complaints_count
    FROM users u
    LEFT JOIN complaints c ON u.user_id = c.assigned_to
    WHERE u.role = 'supervisor'
    GROUP BY u.user_id, u.full_name
    ORDER BY assigned_complaints_count DESC
  `;

  db.query(totalComplaintsSql, (err1, totalComplaintsResult) => {
    if (err1) {
      return res.status(500).json({ error: err1.message });
    }

    stats.total_complaints = totalComplaintsResult[0].total_complaints;

    db.query(complaintsByStatusSql, (err2, complaintsByStatusResult) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      stats.complaints_by_status = complaintsByStatusResult;

      db.query(totalEventsSql, (err3, totalEventsResult) => {
        if (err3) {
          return res.status(500).json({ error: err3.message });
        }

        stats.total_events = totalEventsResult[0].total_events;

        db.query(participantsPerEventSql, (err4, participantsPerEventResult) => {
          if (err4) {
            return res.status(500).json({ error: err4.message });
          }

          stats.participants_per_event = participantsPerEventResult;

          db.query(complaintsPerSupervisorSql, (err5, complaintsPerSupervisorResult) => {
            if (err5) {
              return res.status(500).json({ error: err5.message });
            }

            stats.complaints_per_supervisor = complaintsPerSupervisorResult;

            res.json({
              message: "Dashboard statistics fetched successfully",
              stats
            });
          });
        });
      });
    });
  });
};