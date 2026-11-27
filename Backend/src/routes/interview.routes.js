import { Router } from "express";

import authMiddleware from "../middleware/user.middleware.js";
import upload from "../middleware/file.middleware.js";
import validateMiddleware from "../middleware/validate.middleware.js";

import {
  generateInterviewValidator,
  getInterviewReportValidator,
  generateResumePdfValidator,
} from "../validators/interview.validator.js";

import {
  generateInterviewReportController,
  generateResumePdfController,
  getAllInterview,
  getInterviewReportController,
} from "../controller/interview.controller.js";
import { generalLimiter, interviewLimiter } from "../middleware/rateLimiter.middleware.js";

const interviewRouter = Router();

// Generate Interview Report
interviewRouter.post(
  "/",
  interviewLimiter,

  authMiddleware,
  upload.single("resume"),
  generateInterviewValidator,
  validateMiddleware,
  generateInterviewReportController,
);

// Get Single Interview Report
interviewRouter.get(
  "/report/:interViewDataId",
  generalLimiter,
  authMiddleware,
  getInterviewReportValidator,
  validateMiddleware,
  getInterviewReportController,
);

// Get All Interview Reports
interviewRouter.get("/", generalLimiter, authMiddleware, getAllInterview);

// Generate Resume PDF
interviewRouter.post(
  "/resume/pdf/:interviewReportId",
  generalLimiter,
  authMiddleware,
  generateResumePdfValidator,
  validateMiddleware,
  generateResumePdfController,
);

export default interviewRouter;
