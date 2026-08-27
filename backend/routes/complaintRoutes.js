const express = require("express");
const router = express.Router();

const complaintController = require("../controllers/complaintController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post(
  "/create",
  verifyToken,
  authorizeRoles("citizen"),
  complaintController.createComplaint
);

router.get(
  "/",
  verifyToken,
  authorizeRoles("admin", "supervisor"),
  complaintController.getAllComplaints
);

router.get(
  "/assigned/me",
  verifyToken,
  authorizeRoles("supervisor"),
  complaintController.getMyAssignedComplaints
);

router.put(
  "/:id/status",
  verifyToken,
  authorizeRoles("admin", "supervisor"),
  complaintController.updateComplaintStatus
);

router.put(
  "/:id/assign",
  verifyToken,
  authorizeRoles("admin"),
  complaintController.assignComplaintToSupervisor
);

router.post(
  "/:id/update",
  verifyToken,
  authorizeRoles("admin", "supervisor"),
  complaintController.addComplaintUpdate
);

router.post(
  "/:id/upload-image",
  verifyToken,
  authorizeRoles("citizen", "admin", "supervisor"),
  upload.single("image"),
  complaintController.uploadComplaintImage
);
router.get(
  "/my",
  verifyToken,
  authorizeRoles("citizen"),
  complaintController.getMyComplaints
);
router.post(
  "/:id/rate",
  verifyToken,
  authorizeRoles("citizen"),
  complaintController.submitServiceRating
);
router.get(
  "/categories/all",
  verifyToken,
  complaintController.getComplaintCategories
);

router.get("/:id/updates", verifyToken, complaintController.getComplaintUpdates);
router.get("/:id/images", verifyToken, complaintController.getComplaintImages);
router.get("/:id", verifyToken, complaintController.getComplaintById);

module.exports = router;