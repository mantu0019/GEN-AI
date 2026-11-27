import { body, param } from "express-validator";

// Generate Interview Report Validator
export const generateInterviewValidator = [
  body("jobDescription")
    .trim()
    .notEmpty()
    .withMessage("Job description is required")
    .isLength({ min: 20 })
    .withMessage("Job description must be at least 20 characters"),

  body("selfDescription")
    .trim()
    .notEmpty()
    .withMessage("Self description is required")
    .isLength({ min: 10 })
    .withMessage("Self description must be at least 10 characters"),
];


//  Get Single Interview Report Validator
export const getInterviewReportValidator = [
  param("interViewDataId")
    .notEmpty()
    .withMessage("Interview report ID is required")
    .isMongoId()
    .withMessage("Invalid interview report ID"),
];


//  Get All Interview Reports Validator
export const getAllInterviewValidator = [];


//   Generate Resume PDF Validator
export const generateResumePdfValidator = [
  param("interviewReportId")
    .notEmpty()
    .withMessage("Interview report ID is required")
    .isMongoId()
    .withMessage("Invalid interview report ID"),
];