const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  createStaff
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware");

// Patient registration
router.post("/register", register);

// All roles login
router.post("/login", login);

// Get logged-in user
router.get("/me", authMiddleware, getMe);

// Admin creates doctor or technician
router.post(
  "/create-staff",
  authMiddleware,
  authorizeRoles("ADMIN"),
  createStaff
);

module.exports = router;