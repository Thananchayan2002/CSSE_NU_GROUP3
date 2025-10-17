const express = require("express");
const { register, login } = require("../controllers/User");
const { authenticateToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Only admin can register new users
router.post("/register", authenticateToken, requireAdmin, register);
router.post("/login", login);

module.exports = router;
