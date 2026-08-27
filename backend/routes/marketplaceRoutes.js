const express = require("express");
const router = express.Router();

const marketplaceController = require("../controllers/marketplaceController");

const {
  verifyToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

router.get(
  "/",
  verifyToken,
  marketplaceController.getAllItems
);

router.post(
  "/create",
  verifyToken,
  authorizeRoles("citizen"),
  upload.single("image"),
  marketplaceController.createItem
);

module.exports = router;