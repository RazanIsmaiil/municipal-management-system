const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

router.get(
  "/stats",
  verifyToken,
  authorizeRoles("admin"),
  dashboardController.getDashboardStats
);

module.exports = router;