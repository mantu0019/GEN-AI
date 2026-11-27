import config from "../config/config.js";
import tokenBlackListModel from "../model/tokenblacklisting.js";
import userModel from "../model/user.model.js";
import jwt from "jsonwebtoken";
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized User",
      });
    }

    const isBlackListing = await tokenBlackListModel.findOne({ token });

    if (isBlackListing) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    const decode = jwt.verify(token, config.JWT_SECRET);

    const user = await userModel.findById(decode.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not Found",
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error("Auth Middleware Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default authMiddleware;