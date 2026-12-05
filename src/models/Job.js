const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true },
    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time",
    },
    salary: { type: String },
    description: { type: String, required: true },
    requirements: [String],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Job", jobSchema);
