require("dotenv").config();
const mongoose = require("mongoose");
const Job = require("../models/Job");

const jobs = [
  {
    title: "Node.js Backend Developer",
    company: "TechNova Solutions",
    location: "Ahmedabad",
    type: "Full-time",
    salary: "4-6 LPA",
    description: "Build and maintain REST APIs using Node.js and MongoDB.",
    requirements: ["Node.js", "Express", "MongoDB"],
  },
  {
    title: "React Frontend Developer",
    company: "PixelCraft Labs",
    location: "Remote",
    type: "Full-time",
    salary: "4-7 LPA",
    description: "Develop responsive UIs with React.",
    requirements: ["React", "JavaScript", "CSS"],
  },
  {
    title: "Full Stack Intern",
    company: "CodeBridge Infotech",
    location: "Ahmedabad",
    type: "Internship",
    salary: "8k-12k / month",
    description: "Work on full-stack features with mentorship.",
    requirements: ["HTML/CSS", "JavaScript", "Basic Node.js"],
  },
  {
    title: "Python Developer",
    company: "DataWave Systems",
    location: "Pune",
    type: "Full-time",
    salary: "5-8 LPA",
    description: "Develop backend services and automation scripts.",
    requirements: ["Python", "REST APIs", "SQL"],
  },
  {
    title: "UI/UX Designer",
    company: "Designly Studio",
    location: "Remote",
    type: "Contract",
    salary: "30-50k / month",
    description: "Design intuitive web and mobile interfaces.",
    requirements: ["Figma", "Wireframing", "Prototyping"],
  },
  {
    title: "QA Engineer",
    company: "BugHunters Pvt Ltd",
    location: "Bengaluru",
    type: "Part-time",
    salary: "20-30k / month",
    description: "Write and run test cases for web apps.",
    requirements: ["Manual Testing", "Postman", "Attention to detail"],
  },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Job.deleteMany();
    await Job.insertMany(jobs);
    console.log(`Seeded ${jobs.length} jobs`);
  } catch (e) {
    console.error(e.message);
  } finally {
    await mongoose.disconnect();
  }
})();
