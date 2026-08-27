const db = require("../config/db");

// Get My Notifications
exports.getMyNotifications = (req, res) => {
  const userId = req.user.user_id;

  const sql = `
    SELECT
      notification_id,
      complaint_id,
      event_id,
      type,
      title,
      message,
      is_read,
      created_at
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Notifications fetched successfully",
      notifications: results
    });
  });
};

// Mark Notification As Read
exports.markNotificationAsRead = (req, res) => {
  const userId = req.user.user_id;
  const notificationId = req.params.id;

  const checkSql = `
    SELECT * FROM notifications
    WHERE notification_id = ? AND user_id = ?
  `;

  db.query(checkSql, [notificationId, userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Notification not found" });
    }

    const updateSql = `
      UPDATE notifications
      SET is_read = true
      WHERE notification_id = ?
    `;

    db.query(updateSql, [notificationId], (err2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.json({
        message: "Notification marked as read",
        notification_id: Number(notificationId)
      });
    });
  });
};