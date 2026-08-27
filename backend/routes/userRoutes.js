const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
router.get(
  "/supervisors",
  verifyToken,
  authorizeRoles("admin"),
  userController.getSupervisors
);
router.post(
  "/create-supervisor",
  verifyToken,
  authorizeRoles("admin"),
  userController.createSupervisor
);
router.get(
  "/",
  verifyToken,
  authorizeRoles("admin"),
  userController.getAllUsers
);
router.patch(
  "/:id/toggle-status",
  verifyToken,
  authorizeRoles("admin"),
  userController.toggleUserStatus
);
router.get(
  "/profile",
  verifyToken,
  userController.getMyProfile
);

router.put(
  "/profile",
  verifyToken,
  userController.updateMyProfile
);

router.post(
  "/profile-image",
  verifyToken,
  upload.single("image"),
  userController.uploadProfileImage
);
router.put(
  "/change-password",
  verifyToken,
  userController.changePassword
);
module.exports = router;