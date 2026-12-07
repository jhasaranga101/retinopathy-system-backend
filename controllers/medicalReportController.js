
const { extractMedicalReport } = require("../services/medicalExtractorService");

const extractReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a medical report.",
      });
    }

    const result = await extractMedicalReport(req.file);

    return res.status(200).json({
      message: "Medical report processed successfully",
      data: result,
    });
  } catch (error) {
    console.error(
      "Medical extraction error:",
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).json({
      message: "Failed to extract medical report.",
      error: error.response?.data?.detail || "Medical extraction service unavailable.",
    });
  }
};

module.exports = { extractReport };
