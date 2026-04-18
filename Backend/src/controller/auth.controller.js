import User from "../models/user.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendTokenResponse } from "../utils/jwt.utils.js";

// POST /api/auth/signup
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required." });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res
      .status(400)
      .json({ success: false, message: "Email already registered." });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || "both",
  });

  return res.status(201).json({
    success: true,
    message: "Account created successfully.",
    userId: user._id,
    role: user.role,
  });
});

// POST /api/auth/admin/signup
export const adminSignup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required." });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res
      .status(400)
      .json({ success: false, message: "Email already registered." });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "admin",
  });

  return res.status(201).json({
    success: true,
    message: "Admin account created successfully.",
    userId: user._id,
    role: user.role,
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password required." });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password." });
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const loginMessage =
    user.role === "admin"
      ? "Admin login successful!"
      : "User login successful!";

  sendTokenResponse(user, 200, res, loginMessage);
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  const userId = req.user?.id || req.user?._id;
  const user = await User.findById(userId).select("-password");

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  res.json({ success: true, user });
});
