const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) =>
  res.json({
    name: "Job Application Portal API",
    version: "1.0.0",
    health: "/health",
  }),
);
app.get("/health", (req, res) => res.json({ status: "ok" }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50 });

app.use("/api/auth", authLimiter, require("./routes/auth"));
// app.use("/api/resume", require("./routes/resume"));
// app.use("/api/jobs", require("./routes/jobs"));
// app.use("/api/applications", require("./routes/applications"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
