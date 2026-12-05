const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bad = (res, message) => res.status(400).json({ success: false, message });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return bad(res, "Name, email and password are required");

  if (!emailRegex.test(email)) return bad(res, "Invalid email format");

  if (password.length < 6)
    return bad(res, "Password must be at least 6 characters");

  if (await User.findOne({ email: email.toLowerCase() })) {
    return res
      .status(409)
      .json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    success: true,
    token: generateToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return bad(res, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password",
  );

  if (!user || !(await user.comparePassword(password))) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }

  res.json({
    success: true,
    token: generateToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await req.user.populate(
    "resume",
    "originalName size mimeType createdAt",
  );
  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      resume: user.resume,
    },
  });
});
