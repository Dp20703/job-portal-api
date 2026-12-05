const Job = require("../models/Job");
const Application = require("../models/Application");
const asyncHandler = require("../utils/asyncHandler");

exports.applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job)
    return res.status(404).json({ success: false, message: "Job not found" });

  if (!req.user.resume) {
    return res.status(400).json({
      success: false,
      message: "Please upload a resume before applying",
    });
  }

  const application = await Application.create({
    user: req.user._id,
    job: job._id,
    resume: req.user.resume,
    coverLetter: req?.body?.coverLetter,
  });

  res.status(201).json({
    success: true,
    message: "Application submitted successfully",
    application: {
      id: application._id,
      job: { id: job._id, title: job.title, company: job.company },
      status: application.status,
      appliedAt: application.createdAt,
    },
  });
});

exports.getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ user: req.user._id })
    .populate("job", "title company location type")
    .populate("resume", "originalName size mimeType")
    .sort("-createdAt");

  res.json({ success: true, count: applications.length, applications });
});
