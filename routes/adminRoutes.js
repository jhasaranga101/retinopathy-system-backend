
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getAllPatients,
  getAllDoctors,
  assignDoctor,
  verifyPatient
} = require("../controllers/adminController");

// All routes require ADMIN authentication
router.use(authMiddleware);
router.use(authorizeRoles("ADMIN"));

// View all registered patients
router.get("/patients", getAllPatients);

// Verify patient identity against the submitted NIC
router.patch("/patients/:patientId/verify", verifyPatient);

// View available doctors
router.get("/doctors", getAllDoctors);

// Assign or change patient's doctor
router.put("/assign-doctor", assignDoctor);

module.exports = router;
