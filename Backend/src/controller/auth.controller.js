import userModel from "../model/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../config/config.js";
import tokenBlackListModel from "../model/tokenblacklisting.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/appError.js";

export const registerUserController = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    throw new AppError("all field are required", 401);
  }

  const userAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (userAlreadyExists) {
    throw new AppError("User already exists", 401);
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
    { expiresIn: "1d" },
    {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    },
  );

  res.cookie("token", token);
  const userDetail = user.toObject();

  delete userDetail.password;

  res.status(201).json({
    success: true,
    message: "user register successfully",
    userDetail,
  });
});

export const loginUserController = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError("all field are required", 401);
  }

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    throw new AppError("User Not found", 401);
  }

  const verifyPassword = await bcrypt.compare(password, user.password);
  if (!verifyPassword) {
    throw new AppError("User Not found", 401);
  }

  const token = jwt.sign(
    {
      id: user._id,
    },
    config.JWT_SECRET,
    { expiresIn: "1d" },
   {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    },
  );

  res.cookie("token", token);

  const userDetail = user.toObject();
  delete userDetail.password;

  res.status(200).json({
    success: true,
    message: "logged-In",
    userDetail,
  });
});

export const logOutUserController = asyncHandler(async (req, res) => {
  const token = req.cookies?.token;
  if (!token) {
    throw new AppError("Token not provided", 400);
  }

  if (token) {
    await tokenBlackListModel.create({ token });
  }

  res.clearCookie("token");

  res.status(200).json({
    success: true,
    message: "LogOut successfully",
  });
});

export const getMeUserController = asyncHandler(async (req, res) => {
  const userId = req.user;

  const userDetail = await userModel.findById(userId);
  if (!userDetail) {
    throw new AppError("User not found", 401);
  }

  res.status(200).json({
    success: true,
    message: "data fetched successfully",
    userDetail,
  });
});
