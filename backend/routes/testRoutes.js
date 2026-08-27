const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/db", (req, res) => {
  db.query("SELECT NOW() AS currentTime", (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Test route works",
      currentTime: results[0].currentTime,
    });
  });
});

module.exports = router;