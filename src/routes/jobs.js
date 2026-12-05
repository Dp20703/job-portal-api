const router = require("express").Router();
const auth = require("../middleware/auth");
const { getJobs, getJob } = require("../controllers/jobController");
const { applyToJob } = require("../controllers/applicationController");

router.get("/", getJobs);
router.get("/:id", getJob);
router.post("/:id/apply", auth, applyToJob);

module.exports = router;
