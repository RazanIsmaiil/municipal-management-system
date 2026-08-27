const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post(
  "/create",
  verifyToken,
  authorizeRoles("admin"),
  eventController.createEvent
);

router.get("/", verifyToken, eventController.getAllEvents);

router.get(
  "/my-rsvps",
  verifyToken,
  authorizeRoles("citizen"),
  eventController.getMyRsvps
);

router.post(
  "/upload-image",
  verifyToken,
  authorizeRoles("admin"),
  upload.single("image"),
  eventController.uploadEventImage
);

router.get(
  "/:id/participants",
  verifyToken,
  authorizeRoles("admin"),
  eventController.getEventParticipants
);

router.get(
  "/:id/comments",
  verifyToken,
  eventController.getEventComments
);

router.post(
  "/:id/comments",
  verifyToken,
  authorizeRoles("citizen"),
  eventController.addEventComment
);

router.post(
  "/:id/rsvp",
  verifyToken,
  authorizeRoles("citizen"),
  eventController.rsvpToEvent
);

router.get("/:id", verifyToken, eventController.getEventById);

router.put(
  "/:id",
  verifyToken,
  authorizeRoles("admin"),
  eventController.updateEvent
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("admin"),
  eventController.deleteEvent
);

module.exports = router;