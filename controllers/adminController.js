
const User = require("../models/User");
const mongoose = require("mongoose");

// GET ALL PATIENTS
exports.getAllPatients = async (req, res) => {
  try {
    const patients = await User.find({
      role: "PATIENT"
    })
      .select("fullName email phone isActive assignedDoctor")
      .populate("assignedDoctor", "fullName email")
      .sort({ createdAt: -1 });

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


// GET ALL DOCTORS
exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await User.find({
      role: "DOCTOR",
      isActive: true
    })
      .select("fullName email phone")
      .sort({ fullName: 1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ASSIGN DOCTOR TO PATIENT
exports.assignDoctor = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;

    if (!patientId || !doctorId) {
      return res.status(400).json({
        success: false,
        message: "Patient ID and Doctor ID are required"
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(patientId) ||
      !mongoose.Types.ObjectId.isValid(doctorId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient or doctor ID"
      });
    }

    const patient = await User.findOne({
      _id: patientId,
      role: "PATIENT"
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    if (!patient.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a doctor to an inactive patient"
      });
    }

    const doctor = await User.findOne({
      _id: doctorId,
      role: "DOCTOR",
      isActive: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found"
      });
    }

    patient.assignedDoctor = doctor._id;

    await patient.save();

    res.status(200).json({
      success: true,
      message: "Doctor assigned successfully",
      patient: {
        id: patient._id,
        fullName: patient.fullName,
        assignedDoctor: {
          id: doctor._id,
          fullName: doctor.fullName
        }
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
