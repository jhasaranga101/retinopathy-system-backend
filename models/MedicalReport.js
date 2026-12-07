
const mongoose = require("mongoose");

const ParameterSchema = new mongoose.Schema(
  {
    parameter: {
      type: String,
      required: true,
    },

    value: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    unit: {
      type: String,
      default: null,
    },

    reference_range: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

const TestSchema = new mongoose.Schema(
  {
    test_name: {
      type: String,
      required: true,
    },

    parameters: [ParameterSchema],
  },
  { _id: false }
);

const MedicalReportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    cloudinaryPublicId: {
      type: String,
      required: true,
    },

    cloudinaryUrl: {
      type: String,
      required: true,
    },

    reportDate: {
      type: Date,
      default: null,
    },

    processingStatus: {
      type: String,
      enum: ["uploaded", "processing", "completed", "failed"],
      default: "uploaded",
    },

    tests: [TestSchema],

    extractionData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    extractionError: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "MedicalReport",
  MedicalReportSchema
);
