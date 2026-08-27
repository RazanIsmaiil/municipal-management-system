const db = require("../config/db");

exports.getDirectory = (req, res) => {
  const sql = `
    SELECT *
    FROM local_directory
    ORDER BY category ASC, name ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to fetch directory"
      });
    }

    res.json({
      directory: results
    });
  });
};