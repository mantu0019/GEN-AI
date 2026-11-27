import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../auth/hook/useAuth";
import { useInterview } from "../hooks/useInterview";
import Loading from "../../../components/Loading";
import { useNavigate } from "react-router";
import {
  ArrowRight,
  Briefcase,
  FileText,
  Lightbulb,
  Sparkles,
  Upload,
  User,
  X,
} from "lucide-react";

const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB

// Shared glass styles (same theme as Login / Register / GetMe / Interview)
const glassCard = {
  background: "rgba(255,255,255,0.12)",
  backdropFilter: "blur(14px) saturate(140%)",
  WebkitBackdropFilter: "blur(14px) saturate(140%)",
};

const inputClass =
  "w-full resize-none rounded-2xl border border-white/50 bg-white/10 text-sm leading-6 text-white outline-none backdrop-blur-sm transition placeholder:text-white/70 focus:border-white focus:bg-white/20";

const Home = () => {
  const { authData } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const {
    interviewByUser,
    isLoading,
    error: reduxError,
    getAllReportByUser,
  } = useInterview();

  useEffect(() => {
    const reports = async () => {
      const res = await getAllReportByUser();
      setReports(res.payload.interviewReport);
    };
    reports();
  }, [getAllReportByUser]);

  const fileInputRef = useRef(null);

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleGenerate = async () => {
    setError("");

    if (!jobDescription.trim()) {
      setError("Please enter the target job description.");
      return;
    }

    if (!resume && !selfDescription.trim()) {
      setError("Upload your resume or provide a self-description.");
      return;
    }

    try {
      const result = await interviewByUser({
        jobDescription,
        selfDescription,
        resumeFile: resume,
      });

      if (!result?.interViewDataId) {
        setError("Something went wrong. Please try again.");
        return;
      }

      navigate(`/dashboard/interview/${result.interViewDataId}`);
    } catch (error) {
      console.log("Interview generation failed:", error);
      setError(error?.message || "Something went wrong. Please try again.");
    }
  };

  // -------------------------
  // File validation
  // -------------------------
  if (isLoading) {
    return <Loading />;
  }

  const validateFile = (file) => {
    setError("");

    if (!file) return;

    // PDF check
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are allowed.");
      return;
    }

    // 3MB check
    if (file.size > MAX_FILE_SIZE) {
      setError("Resume size must be less than 3MB.");
      return;
    }

    setResume(file);
  };

  // -------------------------
  // Input change
  // -------------------------

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateFile(file);
  };

  // -------------------------
  // Drag events
  // -------------------------

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];

    validateFile(file);
  };

  // -------------------------
  // Remove resume
  // -------------------------

  const removeResume = () => {
    setResume(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // -------------------------
  // Format file size
  // -------------------------

  const formatFileSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <main className="relative min-h-screen text-white">
      {/* BACKGROUND IMAGE */}

      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/home.avif')" }}
      />

      {/* DARK OVERLAY */}

      <div className="fixed inset-0 bg-black/35 pointer-events-none" />

      {/* BRAND */}

      <div className="absolute left-6 top-6 z-20 flex items-center gap-2 sm:left-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/20 shadow-md backdrop-blur-md">
          <span className="text-lg font-bold text-white">J</span>
        </div>

        <span className="hidden text-lg font-bold tracking-tight text-white drop-shadow sm:inline">
          JobPilot AI
        </span>
      </div>

      {/* PROFILE BUTTON */}

      <button
        onClick={() => navigate("/dashboard/profile")}
        className="group fixed right-6 top-6 z-50 flex items-center gap-2 rounded-xl border border-white/40 bg-white/15 px-4 py-2.5 text-[13px] font-medium text-white shadow-md backdrop-blur-md transition-all duration-300 hover:bg-white/25 active:scale-95"
      >
        <User size={16} />

        <span>My Profile</span>

        <ArrowRight
          size={15}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </button>

      {/* Content */}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-24 sm:px-8">
        {/* Heading */}

        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl">
            Create Your Custom Interview Plan
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
            Let our AI analyze the job requirements and your unique profile to
            build a winning interview strategy.
          </p>
        </div>

        {/* Main Card */}

        <div
          className="overflow-hidden rounded-[32px] border border-white/40 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
          style={glassCard}
        >
          {/* Form */}

          <div className="grid lg:grid-cols-2">
            {/* ================================= */}
            {/* JOB DESCRIPTION */}
            {/* ================================= */}

            <section className="border-b border-white/25 p-5 sm:p-7 lg:border-b-0 lg:border-r">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/40 bg-white/15 text-white">
                    <Briefcase size={16} />
                  </span>

                  <h2 className="font-semibold text-white">
                    Target Job Description
                  </h2>
                </div>

                <span className="rounded-md border border-white/40 bg-white/10 px-2 py-1 text-[10px] font-medium text-white/80">
                  REQUIRED
                </span>
              </div>

              <div className="relative">
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  maxLength={5000}
                  placeholder={`Paste the full job description here...

e.g. "Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design..."`}
                  className={`${inputClass} h-[390px] p-5`}
                />

                <span className="absolute bottom-3 right-4 text-[10px] text-white/70">
                  {jobDescription.length}/5000 chars
                </span>
              </div>
            </section>

            {/* ================================= */}
            {/* PROFILE */}
            {/* ================================= */}

            <section className="p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/40 bg-white/15 text-white">
                  <User size={16} />
                </span>

                <h2 className="font-semibold text-white">
                  {authData.userDetail.username}
                </h2>
              </div>

              {/* Upload heading */}

              <div className="mb-3 flex items-center gap-2">
                <p className="text-xs font-medium text-white">Upload Resume</p>

                <span className="text-[10px] font-semibold text-red-400">
                  RECOMMENDED
                </span>
              </div>

              {/* ================================= */}
              {/* DROP ZONE */}
              {/* ================================= */}

              {!resume ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 text-center backdrop-blur-sm transition-all duration-300 ${
                    isDragging
                      ? "scale-[1.01] border-white bg-white/25"
                      : "border-white/60 bg-white/10 hover:border-white hover:bg-white/20"
                  }`}
                >
                  {/* Upload icon */}

                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white transition group-hover:scale-110">
                    <Upload size={20} />
                  </div>

                  <p className="text-sm font-semibold text-white">
                    {isDragging
                      ? "Drop your resume here"
                      : "Click to upload or drag & drop"}
                  </p>

                  <p className="mt-2 text-xs text-white/75">
                    PDF only • Maximum 3MB
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              ) : (
                /* ================================= */
                /* SELECTED FILE */
                /* ================================= */

                <div className="flex items-center gap-4 rounded-2xl border border-white/50 bg-white/15 p-4 backdrop-blur-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/40 bg-white/15 text-white">
                    <FileText size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {resume.name}
                    </p>

                    <p className="mt-1 text-xs text-white/75">
                      {formatFileSize(resume.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={removeResume}
                    aria-label="Remove resume"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/80 transition hover:bg-red-500/20 hover:text-red-400"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              {/* ================================= */}
              {/* OR */}
              {/* ================================= */}

              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/25" />

                <span className="text-[10px] font-medium uppercase text-white/70">
                  OR
                </span>

                <div className="h-px flex-1 bg-white/25" />
              </div>

              {/* ================================= */}
              {/* SELF DESCRIPTION */}
              {/* ================================= */}

              <label className="mb-3 block text-xs font-medium text-white">
                Quick Self-Description
              </label>

              <textarea
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                className={`${inputClass} h-[145px] p-4`}
              />

              {/* Info */}

              <div className="mt-5 flex items-start gap-2 rounded-2xl border border-white/40 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <Lightbulb size={14} className="mt-0.5 shrink-0 text-white" />

                <p className="text-xs leading-5 text-white/85">
                  Either a Resume or a Self-Description is required to generate
                  a personalized plan.
                </p>
              </div>
            </section>
          </div>

          {/* ================================= */}
          {/* ERROR */}
          {/* ================================= */}

          {error && (
            <div className="border-t border-red-500/40 px-6 py-3">
              <p className="text-[14px] text-red-400">⚠ {error}</p>
            </div>
          )}

          {/* ================================= */}
          {/* FOOTER */}
          {/* ================================= */}

          <div className="flex flex-col gap-5 border-t border-white/25 bg-black/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium text-white">
                <Sparkles size={14} />
                AI-Powered Strategy Generation
              </p>

              <p className="mt-1 text-[11px] text-white/70">
                Usually takes around 30 seconds
              </p>
            </div>

            <button
              onClick={handleGenerate}
              className="group flex h-[50px] items-center justify-center gap-2 rounded-2xl border border-white/30 px-7 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition-all duration-300 hover:brightness-110 active:scale-[0.99]"
              style={{ background: "#06110C" }}
            >
              <Sparkles size={16} />
              Generate My Interview Strategy
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>
          </div>
        </div>

        {/* Reports */}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((elem) => {
            return (
              <div
                key={elem._id}
                onClick={() => navigate(`/dashboard/interview/${elem._id}`)}
                className="group cursor-pointer rounded-3xl border border-white/40 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-white/70 active:scale-[0.98]"
                style={glassCard}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/70">Interview Report</p>

                    <h3 className="mt-1 text-lg font-semibold text-white">
                      AI Interview Analysis
                    </h3>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-white/15 text-sm font-bold text-white">
                    {elem.matchScore}%
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-white/70">Match Score</span>

                  <span className="flex items-center gap-1 text-xs font-semibold text-white transition group-hover:translate-x-1">
                    View Report <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center gap-6 text-[11px] text-white/70">
          <button className="transition hover:text-white">Privacy Policy</button>

          <button className="transition hover:text-white">
            Terms of Service
          </button>

          <button className="transition hover:text-white">Help Center</button>
        </div>
      </div>
    </main>
  );
};

export default Home;