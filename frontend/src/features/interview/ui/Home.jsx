 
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

// Notion-inspired theme
const cardStyle = {
  background: "#FFFFFF",
  border: "1px solid #E7E7E3",
};

const inputClass =
  "w-full resize-none rounded-xl border border-[#E7E7E3] bg-[#FAFAF9] text-sm leading-6 text-[#202020] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#477A5B] focus:bg-white";

const Home = () => {
  const { authData } = useAuth();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);

  const {
    interviewByUser,
    isLoading,
    getAllReportByUser,
  } = useInterview();

  useEffect(() => {
    const fetchReports = async () => {
  try {
    const res = await getAllReportByUser();

    console.log("Interview Reports:", res);

    setReports(res?.interviewReport || []);
  } catch (error) {
    console.error("Failed to fetch interview reports:", error);
    setReports([]);
  }
};

    fetchReports();
  }, [getAllReportByUser]);

  const fileInputRef = useRef(null);

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Generate Interview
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

  // Loading
  if (isLoading) {
    return <Loading />;
  }

  // File validation
  const validateFile = (file) => {
    setError("");

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Resume size must be less than 3MB.");
      return;
    }

    setResume(file);
  };

  // Input change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateFile(file);
  };

  // Drag events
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

  // Remove resume
  const removeResume = () => {
    setResume(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Format file size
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
    <main className="relative min-h-screen bg-[#F7F7F5] text-[#202020]">

      {/* BRAND */}

      <div className="absolute left-6 top-6 z-20 flex items-center gap-2 sm:left-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E7E3] bg-white">
          <span className="text-lg font-bold text-[#477A5B]">J</span>
        </div>

        <span className="hidden text-lg font-bold tracking-tight text-[#202020] sm:inline">
          JobPilot AI
        </span>
      </div>

      {/* PROFILE BUTTON */}

      <button
        onClick={() => navigate("/dashboard/profile")}
        className="group fixed right-6 top-6 z-50 flex items-center gap-2 rounded-xl border border-[#E7E7E3] bg-white px-4 py-2.5 text-[13px] font-medium text-[#202020] transition-all duration-300 hover:border-[#C8D7CB] hover:bg-[#F0F5F0] active:scale-95"
      >
        <User size={16} className="text-[#477A5B]" />

        <span>My Profile</span>

        <ArrowRight
          size={15}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </button>

      {/* CONTENT */}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-24 sm:px-8">

        {/* HEADING */}

        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E0E9E1] bg-[#EAF2EC] px-3 py-1.5 text-xs font-medium text-[#477A5B]">
            <Sparkles size={13} />
            AI-Powered Interview Preparation
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#202020] sm:text-5xl">
            Create Your Custom Interview Plan
          </h1>

           
        </div>

        {/* MAIN CARD */}

        <div
          className="overflow-hidden rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
          style={cardStyle}
        >

          <div className="grid lg:grid-cols-2">

            {/* JOB DESCRIPTION */}

            <section className="border-b border-[#E7E7E3] p-5 sm:p-7 lg:border-b-0 lg:border-r">

              <div className="mb-5 flex items-center justify-between">

                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#477A5B]">
                    <Briefcase size={17} />
                  </span>

                  <h2 className="font-semibold text-[#202020]">
                    Target Job Description
                  </h2>
                </div>

                <span className="rounded-md border border-[#E7E7E3] bg-[#FAFAF9] px-2 py-1 text-[10px] font-semibold tracking-wide text-[#787878]">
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

                <span className="absolute bottom-3 right-4 text-[10px] text-[#A1A1AA]">
                  {jobDescription.length}/5000 chars
                </span>

              </div>

            </section>

            {/* PROFILE */}

            <section className="p-5 sm:p-7">

              <div className="mb-5 flex items-center gap-3">

                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#477A5B]">
                  <User size={17} />
                </span>

                <h2 className="font-semibold text-[#202020]">
                  {authData?.userDetail?.username}
                </h2>

              </div>

              {/* UPLOAD HEADING */}

              <div className="mb-3 flex items-center gap-2">

                <p className="text-xs font-semibold text-[#202020]">
                  Upload Resume
                </p>

                <span className="text-[10px] font-semibold text-[#477A5B]">
                  RECOMMENDED
                </span>

              </div>

              {/* DROP ZONE */}

              {!resume ? (

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 text-center transition-all duration-300 ${
                    isDragging
                      ? "border-[#477A5B] bg-[#EAF2EC]"
                      : "border-[#DCDCD6] bg-[#FAFAF9] hover:border-[#477A5B] hover:bg-[#F0F5F0]"
                  }`}
                >

                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#E0E9E1] bg-white text-[#477A5B] transition group-hover:scale-110">
                    <Upload size={20} />
                  </div>

                  <p className="text-sm font-semibold text-[#202020]">
                    {isDragging
                      ? "Drop your resume here"
                      : "Click to upload or drag & drop"}
                  </p>

                  <p className="mt-2 text-xs text-[#929292]">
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

                /* SELECTED FILE */

                <div className="flex items-center gap-4 rounded-2xl border border-[#E7E7E3] bg-[#FAFAF9] p-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EC] text-[#477A5B]">
                    <FileText size={22} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="truncate text-sm font-semibold text-[#202020]">
                      {resume.name}
                    </p>

                    <p className="mt-1 text-xs text-[#929292]">
                      {formatFileSize(resume.size)}
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={removeResume}
                    aria-label="Remove resume"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#929292] transition hover:bg-red-50 hover:text-red-500"
                  >
                    <X size={18} />
                  </button>

                </div>

              )}

              {/* OR */}

              <div className="my-6 flex items-center gap-4">

                <div className="h-px flex-1 bg-[#E7E7E3]" />

                <span className="text-[10px] font-semibold uppercase text-[#A1A1AA]">
                  OR
                </span>

                <div className="h-px flex-1 bg-[#E7E7E3]" />

              </div>

              {/* SELF DESCRIPTION */}

              <label className="mb-3 block text-xs font-semibold text-[#202020]">
                Quick Self-Description
              </label>

              <textarea
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                className={`${inputClass} h-[145px] p-4`}
              />

              {/* INFO */}

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#E0E9E1] bg-[#F5F8F5] px-4 py-3">

                <Lightbulb
                  size={15}
                  className="mt-0.5 shrink-0 text-[#477A5B]"
                />

                <p className="text-xs leading-5 text-[#626B63]">
                  Either a Resume or a Self-Description is required to generate
                  a personalized plan.
                </p>

              </div>

            </section>

          </div>

          {/* ERROR */}

          {error && (
            <div className="border-t border-red-100 bg-red-50 px-6 py-3">
              <p className="text-[14px] text-red-600">
                ⚠ {error}
              </p>
            </div>
          )}

          {/* FOOTER */}

          <div className="flex flex-col gap-5 border-t border-[#E7E7E3] bg-[#FAFAF9] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">

            <div>

              <p className="flex items-center gap-2 text-xs font-semibold text-[#202020]">
                <Sparkles size={14} className="text-[#477A5B]" />
                AI-Powered Strategy Generation
              </p>

              <p className="mt-1 text-[11px] text-[#929292]">
                Usually takes around 30 seconds
              </p>

            </div>

            <button
              onClick={handleGenerate}
              className="group flex h-[50px] items-center justify-center gap-2 rounded-xl bg-[#477A5B] px-7 text-[15px] font-semibold text-white transition-all duration-300 hover:bg-[#386448] active:scale-[0.99]"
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

        {/* REPORTS */}

        <div className="mt-10">

          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#202020]">
              Previous Interviews
            </h2>

            <p className="mt-1 text-sm text-[#929292]">
              Access your previously generated interview reports.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {reports.map((elem) => {

              return (

                <div
                  key={elem._id}
                  onClick={() => navigate(`/dashboard/interview/${elem._id}`)}
                  className="group cursor-pointer rounded-2xl border border-[#E7E7E3] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C8D7CB] hover:shadow-[0_8px_25px_rgba(0,0,0,0.04)] active:scale-[0.98]"
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-xs font-medium text-[#929292]">
                        Interview Report
                      </p>

                      <h3 className="mt-1 text-lg font-semibold text-[#202020]">
                        AI Interview Analysis
                      </h3>

                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E0E9E1] bg-[#EAF2EC] text-sm font-bold text-[#477A5B]">
                      {elem.matchScore}%
                    </div>

                  </div>

                  <div className="mt-5 flex items-center justify-between">

                    <span className="text-xs text-[#929292]">
                      Match Score
                    </span>

                    <span className="flex items-center gap-1 text-xs font-semibold text-[#477A5B] transition group-hover:translate-x-1">
                      View Report <ArrowRight size={13} />
                    </span>

                  </div>

                </div>

              );

            })}

          </div>

          {reports.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#E0E0DA] bg-white px-5 py-10 text-center">
              <FileText className="mx-auto mb-3 text-[#A1A1AA]" size={28} />

              <p className="text-sm font-medium text-[#202020]">
                No interview reports yet
              </p>

              <p className="mt-1 text-xs text-[#929292]">
                Generate your first interview strategy to get started.
              </p>
            </div>
          )}

        </div>

      </div>

    </main>
  );
};

export default Home;
 