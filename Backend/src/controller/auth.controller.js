import userModel from "../model/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../config/config.js";
import tokenBlackListModel from "../model/tokenblacklisting.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/appError.js";

// Cookie Configuration
const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
};

const clearCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

// REGISTER USER

export const registerUserController = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new AppError("All fields are required", 400);
  }

  const userAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (userAlreadyExists) {
    throw new AppError("User already exists", 409);
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hashPassword,
  });

  const token = jwt.sign(
    {
      id: user._id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );

  res.cookie("token", token, cookieOptions);

  const userDetail = user.toObject();

  delete userDetail.password;

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    userDetail,
  });
});

// LOGIN USER

export const loginUserController = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError("All fields are required", 400);
  }

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const verifyPassword = await bcrypt.compare(password, user.password);

  if (!verifyPassword) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    {
      id: user._id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );

  res.cookie("token", token, cookieOptions);

  const userDetail = user.toObject();

  delete userDetail.password;

  return res.status(200).json({
    success: true,
    message: "Logged in successfully",
    userDetail,
  });
});

// LOGOUT USER

export const logOutUserController = asyncHandler(async (req, res) => {
  const token = req.cookies?.token;

  if (!token) {
    throw new AppError("Token not provided", 400);
  }

  await tokenBlackListModel.create({
    token,
  });

  res.clearCookie("token", clearCookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// GET LOGGED-IN USER

export const getMeUserController = asyncHandler(async (req, res) => {
  const userId = req.user;

  if (!userId) {
    throw new AppError("Unauthorized user", 401);
  }

  const userDetail = await userModel.findById(userId);

  if (!userDetail) {
    throw new AppError("User not found", 404);
  }

  return res.status(200).json({
    success: true,
    message: "User data fetched successfully",
    userDetail,
  });
});