const Resume = require("../models/Resume");
const asyncHandler = require("../utils/asyncHandler");

exports.uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded. Use form-data with field name "resume"',
    });
  }
  const resume = await Resume.create({
    user: req.user._id,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    data: req.file.buffer,
  });
  req.user.resume = resume._id;
  await req.user.save();

  res.status(201).json({
    success: true,
    message: "Resume uploaded successfully",
    resume: {
      id: resume._id,
      originalName: resume.originalName,
      mimeType: resume.mimeType,
      size: resume.size,
      uploadedAt: resume.createdAt,
    },
  });
});

exports.downloadResume = asyncHandler(async (req, res) => {
  if (!req.user.resume) {
    return res
      .status(404)
      .json({ success: false, message: "No resume uploaded yet" });
  }
  const resume = await Resume.findById(req.user.resume).select("+data");

  if (!resume) {
    return res
      .status(404)
      .json({ success: false, message: "Resume not found" });
  }

  res.set({
    "Content-Type": resume.mimeType,
    "Content-Disposition": `inline; filename="${encodeURIComponent(resume.originalName)}"`,
  });

  res.send(resume.data);
});
