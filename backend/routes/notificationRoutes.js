const express = require("express");
const router = express.Router();

const notificationController = require("../controllers/notificationController");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/my", verifyToken, notificationController.getMyNotifications);
router.put("/:id/read", verifyToken, notificationController.markNotificationAsRead);

module.exports = router;