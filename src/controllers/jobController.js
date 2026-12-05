const Job = require("../models/Job");
const asyncHandler = require("../utils/asyncHandler");

exports.getJobs = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.search) {
    const rx = new RegExp(
      req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [{ title: rx }, { company: rx }, { location: rx }];
  }

  const jobs = await Job.find(filter).sort("-createdAt");

  res.json({ success: true, count: jobs.length, jobs });
});

exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job)
    return res.status(404).json({ success: false, message: "Job not found" });

  res.json({ success: true, job });
});
