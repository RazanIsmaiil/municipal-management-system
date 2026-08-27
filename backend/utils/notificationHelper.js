const db = require("../config/db");

const createNotification = ({
  user_id,
  complaint_id = null,
  event_id = null,
  type = "system",
  title = "Notification",
  message
}) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO notifications (user_id, complaint_id, event_id, type, title, message)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [user_id, complaint_id, event_id, type, title, message],
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
  });
};

module.exports = { createNotification };