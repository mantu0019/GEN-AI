// import { PDFParse } from "pdf-parse";
// import generateInterviewReport, {
//   generateResumePdf,
// } from "../services/ai.service.js";
// import interviewReportModel from "../model/interviewReport.model.js";
// import asyncHandler from "../utils/asyncHandler.js";

// export const generateInterviewReportController = asyncHandler(
//   async (req, res) => {
//     if (!req.file) {
//       throw new AppError("Resume PDF is required", 401);
//     }

//     const pdfResult = await new PDFParse(
//       new Uint8Array(req.file.buffer),
//     ).getText();

//     const resumeContent = pdfResult.text;

//     const { jobDescription, selfDescription } = req.body;

//     if (!jobDescription || !selfDescription) {
//       throw new AppError(" jobDescription, selfDescription are required", 401);
//     }

//     const interviewReportByAi = await generateInterviewReport({
//       resume: resumeContent,
//       jobDescription,
//       selfDescription,
//     });

//     const newInterViewReport = await interviewReportModel.create({
//       ...interviewReportByAi,
//       user: req.user.id,
//       resume: resumeContent,
//       selfDescription,
//       jobDescription,
//     });

//     res.status(201).json({
//       success: true,
//       message: "resume Created successfully",
//       interViewDataId: newInterViewReport._id,

//       newInterViewReport,
//     });
//   },
// );

// export const getInterviewReportController = asyncHandler(async (req, res) => {
//   const { interViewDataId } = req.params;
//   console.log("interviewid", interViewDataId);
//   if (!interViewDataId) {
//     throw new AppError("interview data is required", 401);
//   }

//   const interViewData = await interviewReportModel.findOne({
//     _id: interViewDataId,
//     user: req.user.id,
//   });

//   if (!interViewData) {
//     throw new AppError("interview data is not found", 401);
//   }
//   res.status(200).json({
//     success: true,
//     message: "fetched all interview data",
//     interViewData,
//   });
// });

// export const getAllInterview = asyncHandler(async (req, res) => {
//   const userId = req.user?._id;

//   if (!userId) {
//     throw new AppError("Unauthorized: User ID not found", 401);
//   }

//   const interviewReport = await interviewReportModel
//     .find({ user: userId })
//     .sort({ createdAt: -1 })
//     .select(
//       "-resume -jobDescription -selfDescription -__v -technicalQuestion -behavioralQuestion -skillGap -preparationPlan",
//     );
//   return res.status(200).json({
//     success: true,
//     message: "Interview reports fetched successfully",
//     interviewReport,
//   });
// });
// export const generateResumePdfController = asyncHandler(async (req, res) => {
//   const { interviewReportId } = req.params;

//   const interviewReport = await interviewReportModel.findOne({
//     _id: interviewReportId,
//     user: req.user.id,
//   });
//   if (!interviewReport) {
//     throw new AppError("Interview Report Not Available", 401);
//   }

//   const { resume, jobDescription, selfDescription } = interviewReport;

//   const pdfBuffer = await generateResumePdf({
//     resume,
//     jobDescription,
//     selfDescription,
//   });

//   res.set({
//     "Content-Type": "application/pdf",
//     "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
//   });

//   res.send(pdfBuffer);
// });

import { PDFParse } from "pdf-parse";

import generateInterviewReport, {
  generateResumePdf,
} from "../services/ai.service.js";

import interviewReportModel from "../model/interviewReport.model.js";

import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/appError.js";

export const generateInterviewReportController = asyncHandler(
  async (req, res) => {
    const userId = req.user?._id;

    if (!userId) {
      throw new AppError("Unauthorized User", 401);
    }

    if (!req.file) {
      throw new AppError("Resume PDF is required", 400);
    }

    const pdfResult = await new PDFParse(
      new Uint8Array(req.file.buffer),
    ).getText();

    const resumeContent = pdfResult.text;

    const { jobDescription, selfDescription } = req.body;

    if (!jobDescription || !selfDescription) {
      throw new AppError(
        "Job description and self description are required",
        400,
      );
    }

    const interviewReportByAi = await generateInterviewReport({
      resume: resumeContent,
      jobDescription,
      selfDescription,
    });

    const newInterViewReport = await interviewReportModel.create({
      ...interviewReportByAi,
      resume: resumeContent,
      selfDescription,
      jobDescription,
      user: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Interview report created successfully",
      interViewDataId: newInterViewReport._id,
      newInterViewReport,
    });
  },
);

// GET SINGLE INTERVIEW REPORT

export const getInterviewReportController = asyncHandler(async (req, res) => {
  const { interViewDataId } = req.params;
  const userId = req.user?._id;

  if (!userId) {
    throw new AppError("Unauthorized User", 401);
  }

  if (!interViewDataId) {
    throw new AppError("Interview data ID is required", 400);
  }

  const interViewData = await interviewReportModel.findOne({
    _id: interViewDataId,
    user: userId,
  });

  if (!interViewData) {
    throw new AppError("Interview report not found", 404);
  }

  return res.status(200).json({
    success: true,
    message: "Interview report fetched successfully",
    interViewData,
  });
});

// GET ALL INTERVIEW REPORTS OF LOGGED-IN USER

export const getAllInterview = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new AppError("Unauthorized User", 401);
  }

  const interviewReport = await interviewReportModel
    .find({ user: userId })
    .sort({ createdAt: -1 })
    .select(
      "-resume -jobDescription -selfDescription -__v -technicalQuestion -behavioralQuestion -skillGap -preparationPlan",
    );

  return res.status(200).json({
    success: true,
    message: "Interview reports fetched successfully",
    interviewReport,
  });
});

// GENERATE RESUME PDF

export const generateResumePdfController = asyncHandler(async (req, res) => {
  const { interviewReportId } = req.params;
  const userId = req.user?._id;

  if (!userId) {
    throw new AppError("Unauthorized User", 401);
  }

  if (!interviewReportId) {
    throw new AppError("Interview report ID is required", 400);
  }

  const interviewReport = await interviewReportModel.findOne({
    _id: interviewReportId,
    user: userId,
  });

  if (!interviewReport) {
    throw new AppError("Interview report not found", 404);
  }

  const { resume, jobDescription, selfDescription } = interviewReport;

  const pdfBuffer = await generateResumePdf({
    resume,
    jobDescription,
    selfDescription,
  });

  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
  });

  return res.send(pdfBuffer);
});
