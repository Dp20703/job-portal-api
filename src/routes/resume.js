const router = require("express").Router();
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  uploadResume,
  downloadResume,
} = require("../controllers/resumeController");

router.post("/upload", auth, upload, uploadResume);
router.get("/", auth, downloadResume);

module.exports = router;
