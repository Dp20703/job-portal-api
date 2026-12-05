const multer = require("multer");

const allowed = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowed.includes(file.mimetype)) return cb(null, true);
    const err = new Error("Only PDF, DOC and DOCX files are allowed");
    err.statusCode = 400;
    cb(err);
  },
});

module.exports = upload.single("resume");
