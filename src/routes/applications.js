const router = require("express").Router();
const auth = require("../middleware/auth");
const { getMyApplications } = require("../controllers/applicationController");

router.get("/", auth, getMyApplications);

module.exports = router;
