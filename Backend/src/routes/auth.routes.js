import { Router } from "express";
import {
  getMeUserController,
  loginUserController,
  logOutUserController,
  registerUserController,
} from "../controller/auth.controller.js";
import authMiddleware from "../middleware/user.middleware.js";
import {
  loginValidator,
  registerValidator,
} from "../validators/auth.validators.js";
import validateMiddleware from "../middleware/validate.middleware.js";
import { authLimiter } from "../middleware/rateLimiter.middleware.js";

const authRouter = Router();

authRouter.post(
  "/register",
  authLimiter,
  registerValidator,
  validateMiddleware,
  registerUserController,
);
authRouter.post(
  "/login",
  authLimiter,
  loginValidator,
  validateMiddleware,
  loginUserController,
);

authRouter.get("/logout", logOutUserController);
authRouter.get("/get-me", authMiddleware, getMeUserController);

export default authRouter;
