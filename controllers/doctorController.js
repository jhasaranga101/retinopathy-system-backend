
const User = require("../models/User");

// GET MY ASSIGNED PATIENTS
exports.getMyPatients = async (req, res) => {
  try {
    const patients = await User.find({
      role: "PATIENT",
      assignedDoctor: req.user.id,
      isActive: true
    })
      .select("fullName email phone createdAt")
      .sort({ fullName: 1 });

    res.status(200).json({
      success: true,
      count: patients.length,
      patients
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
