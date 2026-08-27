const express = require("express");
const router = express.Router();

const localDirectoryController = require("../controllers/localDirectoryController");

router.get("/", localDirectoryController.getDirectory);

module.exports = router;