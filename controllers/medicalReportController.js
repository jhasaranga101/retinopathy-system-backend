
const { extractMedicalReport } = require("../services/medicalExtractorService");
const { uploadMedicalReport } = require("../services/cloudinaryService");
const MedicalReport = require("../models/MedicalReport");

const getExtractedReportDate = (extractedData) => {
  const candidates = [
    extractedData?.reportDate,
    extractedData?.report_date,
    extractedData?.metadata?.reportDate,
    extractedData?.metadata?.report_date,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;

    if (/^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
      const date = new Date(`${candidate}T00:00:00.000Z`);
      if (!Number.isNaN(date.getTime())) return date;
    }

    if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(candidate)) {
      const [day, month, year] = candidate.split(/[/-]/).map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      ) {
        return date;
      }
    }

    const date = new Date(candidate);
    if (!Number.isNaN(date.getTime())) return date;
  }

  return null;
};

const extractReport = async (req, res) => {
  let uploadedFile = null;
  let report = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a medical report.",
      });
    }

    // Get patient ID from authenticated user
    const patientId = req.user?._id || req.user?.id;

    if (!patientId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    // Validate PDF signature
    if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(400).json({
        message: "Invalid PDF file.",
      });
    }

    // Step 1: Upload original PDF to Cloudinary
    uploadedFile = await uploadMedicalReport(req.file);

    // Step 2: Create report record in MongoDB
    report = await MedicalReport.create({
      patientId,
      fileName: req.file.originalname,
      cloudinaryPublicId: uploadedFile.publicId,
      cloudinaryUrl: uploadedFile.secureUrl,
      processingStatus: "processing",
    });

    // Step 3: Extract medical parameters using Python API
    let result;

    try {
      result = await extractMedicalReport(req.file);
    } catch (error) {
      report.processingStatus = "failed";
      report.extractionError =
        error.response?.data?.detail || error.message;

      await report.save();

      return res.status(502).json({
        message: "PDF uploaded, but medical extraction failed.",
        reportId: report._id,
        processingStatus: "failed",
      });
    }

    // Step 4: Get extracted JSON
    const extractedData = result.data || result;

    // Step 5: Save extracted results in MongoDB
    report.tests = Array.isArray(extractedData.tests) ? extractedData.tests : [];
    report.extractionData = extractedData;
    report.reportDate = getExtractedReportDate(extractedData);
    report.processingStatus = "completed";

    await report.save();

    // Step 6: Return results to frontend
    return res.status(201).json({
      message: "Medical report uploaded and processed successfully.",

      data: {
        reportId: report._id,
        fileName: report.fileName,
        reportDate: report.reportDate,
        processingStatus: report.processingStatus,
        tests: report.tests,
        extractionData: report.extractionData,
      },
    });

  } catch (error) {
    console.error("Medical report error:", error);

    // Remove uploaded Cloudinary asset if database creation failed
    if (uploadedFile && !report) {
      try {
        const cloudinary = require("../config/cloudinary");

        await cloudinary.uploader.destroy(
          uploadedFile.publicId,
          { resource_type: "raw", type: "authenticated" }
        );
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError.message);
      }
    }

    return res.status(500).json({
      message: "Failed to process medical report.",
      error: error.message,
    });
  }
};

const getReports = async (req, res) => {
  try {
    const reports = await MedicalReport.find({
      patientId: req.user.id,
    })
      .select("-extractionError")
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: reports });
  } catch (error) {
    console.error("Get medical reports error:", error);
    return res.status(500).json({
      message: "Failed to retrieve medical reports.",
    });
  }
};

const getReportById = async (req, res) => {
  try {
    const report = await MedicalReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: "Medical report not found.",
      });
    }

    const isOwner = report.patientId.toString() === req.user.id;
    const isMedicalStaff = ["DOCTOR", "TECHNICIAN", "ADMIN"].includes(req.user.role);

    if (!isOwner && !isMedicalStaff) {
      return res.status(403).json({
        message: "You do not have permission to access this report.",
      });
    }

    return res.status(200).json({ data: report });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid medical report ID.",
      });
    }

    console.error("Get medical report error:", error);
    return res.status(500).json({
      message: "Failed to retrieve the medical report.",
    });
  }
};

module.exports = {
  extractReport,
  getReports,
  getReportById,
};
