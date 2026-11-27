import { useEffect, useMemo, useState } from "react";
import { useInterview } from "../hooks/useInterview";
import { useParams } from "react-router";
import { ArrowLeft, ArrowRight, Check, Download } from "lucide-react";

// Shared glass styles (same theme as Login / Register / GetMe)
const glassCard = {
  background: "rgba(255,255,255,0.12)",
  backdropFilter: "blur(14px) saturate(140%)",
  WebkitBackdropFilter: "blur(14px) saturate(140%)",
};

const Background = () => (
  <>
    {/* BACKGROUND IMAGE */}
    <div
      className="fixed inset-0 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/bg.jpg')" }}
    />

    {/* DARK OVERLAY */}
    <div className="fixed inset-0 bg-black/35 pointer-events-none" />
  </>
);

const Interview = () => {
  const { interviewId } = useParams();
  const [isGeneratingResume, setIsGeneratingResume] = useState(false);
  const { interviewData, reportByUser, generatedResumePdfByUser } =
    useInterview();

  useEffect(() => {
    const fetchInterview = async () => {
      if (interviewId) {
        await reportByUser({ interViewDataId: interviewId });
      }
    };
    fetchInterview();
  }, [interviewId]);

  const data =
    interviewData?.newInterViewReport ||
    interviewData?.interViewData ||
    interviewData;

  const [activeSection, setActiveSection] = useState("technical");
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [activeDay, setActiveDay] = useState(0);
  const [search, setSearch] = useState("");
  const [showApproach, setShowApproach] = useState(false);

  const [notes, setNotes] = useState({});

  const [reviewed, setReviewed] = useState({
    technical: new Set(),
    behavioral: new Set(),
  });

  const [completedTasks, setCompletedTasks] = useState({});

  // --------------------------------
  // AI DATA
  // --------------------------------

  const technicalQuestions = data?.technicalQuestion || [];
  const behavioralQuestions = data?.behavioralQuestion || [];
  const skillGaps = data?.skillGap || [];
  const preparationPlan = data?.preparationPlan || [];

  const questions =
    activeSection === "technical" ? technicalQuestions : behavioralQuestions;

  // --------------------------------
  // SEARCH
  // --------------------------------

  const filteredQuestions = useMemo(() => {
    if (!search.trim()) {
      return questions.map((q, i) => ({
        ...q,
        _index: i,
      }));
    }

    const term = search.toLowerCase();

    return questions
      .map((q, i) => ({
        ...q,
        _index: i,
      }))
      .filter((q) => q.question?.toLowerCase().includes(term));
  }, [questions, search]);

  const currentQuestion = questions[activeQuestion];

  const noteKey = `${activeSection}-${activeQuestion}`;

  // --------------------------------
  // RESET APPROACH
  // --------------------------------

  useEffect(() => {
    setShowApproach(false);
  }, [activeQuestion, activeSection]);

  // --------------------------------
  // RESET QUESTION WHEN SECTION CHANGES
  // --------------------------------

  useEffect(() => {
    setActiveQuestion(0);
  }, [activeSection]);

  // --------------------------------
  // KEYBOARD
  // --------------------------------

  useEffect(() => {
    if (activeSection === "roadmap") return;

    const onKeyDown = (e) => {
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") {
        return;
      }

      if (e.key === "ArrowRight" && activeQuestion < questions.length - 1) {
        setActiveQuestion((prev) => prev + 1);
      }

      if (e.key === "ArrowLeft" && activeQuestion > 0) {
        setActiveQuestion((prev) => prev - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeSection, activeQuestion, questions.length]);

  // --------------------------------
  // SECTION
  // --------------------------------

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setActiveQuestion(0);
    setSearch("");
  };

  // --------------------------------
  // REVIEW
  // --------------------------------

  const toggleReviewed = (index) => {
    setReviewed((prev) => {
      const next = new Set(prev[activeSection]);

      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }

      return {
        ...prev,
        [activeSection]: next,
      };
    });
  };

  // --------------------------------
  // TASK
  // --------------------------------

  const toggleTask = (dayIndex, taskIndex) => {
    const key = `${dayIndex}-${taskIndex}`;

    setCompletedTasks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // --------------------------------
  // DAY COMPLETION
  // --------------------------------

  const dayCompletion = (day, dayIndex) => {
    const tasks = day.task || [];

    if (!tasks.length) return 0;

    const done = tasks.filter(
      (_, taskIndex) => completedTasks[`${dayIndex}-${taskIndex}`],
    ).length;

    return Math.round((done / tasks.length) * 100);
  };

  // --------------------------------
  // SECTION PROGRESS
  // --------------------------------

  const sectionProgress = (section) => {
    const total =
      section === "technical"
        ? technicalQuestions.length
        : behavioralQuestions.length;

    const done = reviewed[section]?.size || 0;

    return {
      done,
      total,
    };
  };

  // --------------------------------
  // OVERALL PROGRESS
  // --------------------------------

  const overallProgress = useMemo(() => {
    const technicalTotal = technicalQuestions.length;
    const behavioralTotal = behavioralQuestions.length;

    const technicalDone = reviewed.technical?.size || 0;

    const behavioralDone = reviewed.behavioral?.size || 0;

    const total = technicalTotal + behavioralTotal;

    const done = technicalDone + behavioralDone;

    if (!total) return 0;

    return Math.round((done / total) * 100);
  }, [reviewed, technicalQuestions.length, behavioralQuestions.length]);

  // --------------------------------
  // RESUME DOWNLOAD
  // --------------------------------

  const handleResumeDownload = async () => {
    try {
      if (!interviewId) {
        console.log("Id not found");
        return;
      }

      setIsGeneratingResume(true);

      const pdfBlob = await generatedResumePdfByUser(interviewId);

      console.log("PDF received:", pdfBlob);

      // PDF download
      const url = window.URL.createObjectURL(
        new Blob([pdfBlob], {
          type: "application/pdf",
        }),
      );

      const link = document.createElement("a");

      link.href = url;
      link.download = "my-resume.pdf";

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Resume generation failed:", error);
    } finally {
      setIsGeneratingResume(false);
    }
  };

  // --------------------------------
  // LOADING / EMPTY
  // --------------------------------

  if (!interviewData) {
    return (
      <main className="relative flex min-h-screen items-center justify-center text-white">
        <Background />

        <div className="relative z-10 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-white/30 border-t-white" />

          <p className="text-sm font-medium tracking-wide text-white drop-shadow">
            Loading your interview plan...
          </p>
        </div>
      </main>
    );
  }

  // --------------------------------
  // UI
  // --------------------------------

  const navBtn = (active) =>
    `w-full rounded-2xl border px-3.5 py-3 text-left text-[13px] font-medium transition-all ${
      active
        ? "border-white/30 bg-[#06110C] text-white shadow-[0_6px_18px_rgba(0,0,0,0.25)]"
        : "border-transparent text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <main className="relative min-h-screen text-white">
      <Background />

      <div className="relative z-10 mx-auto max-w-[1500px] p-3 sm:p-5 lg:p-8">
        {/* Main Card */}

        <div
          className="overflow-hidden rounded-[32px] border border-white/40 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
          style={glassCard}
        >
          <div className="grid min-h-[750px] grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)_290px]">
            {/* ================================= */}
            {/* LEFT SIDEBAR */}
            {/* ================================= */}

            <aside className="border-b border-white/25 lg:border-b-0 lg:border-r">
              <div className="flex h-full flex-col p-5">
                {/* Brand */}

                <div className="mb-6 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/20 shadow-md backdrop-blur-md">
                    <span className="text-lg font-bold text-white">J</span>
                  </div>

                  <span className="text-lg font-bold tracking-tight text-white drop-shadow">
                    JobPilot AI
                  </span>
                </div>

                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-white/70">Interview</p>

                    <h1 className="mt-1 text-sm font-semibold text-white">
                      {data?.title || "Interview Plan"}
                    </h1>
                  </div>

                  <span className="text-[11px] text-white/80">
                    {overallProgress}%
                  </span>
                </div>

                {/* Progress */}

                <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{
                      width: `${overallProgress}%`,
                    }}
                  />
                </div>

                {/* Navigation */}

                <nav className="space-y-2">
                  <button
                    onClick={() => handleSectionChange("technical")}
                    className={navBtn(activeSection === "technical")}
                  >
                    <div className="flex justify-between">
                      <span>Technical Questions</span>

                      <span className="text-[11px]">
                        {technicalQuestions.length}
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSectionChange("behavioral")}
                    className={navBtn(activeSection === "behavioral")}
                  >
                    <div className="flex justify-between">
                      <span>Behavioral Questions</span>

                      <span className="text-[11px]">
                        {behavioralQuestions.length}
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setActiveSection("roadmap");
                      setActiveDay(0);
                    }}
                    className={navBtn(activeSection === "roadmap")}
                  >
                    Road Map
                  </button>
                </nav>

                {/* Questions */}

                {activeSection !== "roadmap" && (
                  <div className="mt-8 flex min-h-0 flex-1 flex-col">
                    <div className="mb-3 flex justify-between">
                      <p className="text-xs font-medium text-white/80">
                        Questions
                      </p>

                      <p className="text-[11px] text-white/70">
                        {sectionProgress(activeSection).done}/
                        {sectionProgress(activeSection).total}
                      </p>
                    </div>

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search questions..."
                      className="mb-3 w-full rounded-xl border border-white/50 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none backdrop-blur-sm placeholder:text-white/70 focus:border-white focus:bg-white/20"
                    />

                    <div className="max-h-[380px] space-y-1 overflow-y-auto pr-1">
                      {filteredQuestions.map((item) => (
                        <button
                          key={item._index}
                          onClick={() => setActiveQuestion(item._index)}
                          className={`w-full rounded-xl px-3 py-2 text-left text-xs transition ${
                            activeQuestion === item._index
                              ? "bg-white/25 text-white"
                              : "text-white/75 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                reviewed[activeSection]?.has(item._index)
                                  ? "bg-white"
                                  : "bg-white/30"
                              }`}
                            />
                            Question {item._index + 1}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resume download */}

                <button
                  disabled={isGeneratingResume}
                  onClick={handleResumeDownload}
                  className="mt-6 flex h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl border border-white/30 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition-all duration-300 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ background: "#06110C" }}
                >
                  {isGeneratingResume ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Download size={17} />
                  )}

                  {isGeneratingResume
                    ? "Generating Resume..."
                    : "Resume Download"}
                </button>
              </div>
            </aside>

            {/* ================================= */}
            {/* MAIN */}
            {/* ================================= */}

            <main className="min-w-0">
              <div className="min-h-[750px] p-5 sm:p-8">
                {/* ROADMAP */}

                {activeSection === "roadmap" ? (
                  <div className="mx-auto max-w-3xl">
                    <div className="mb-8">
                      <p className="text-xs text-white/70">
                        AI Preparation Plan
                      </p>

                      <h1 className="mt-2 text-[30px] font-bold tracking-tight text-white drop-shadow-sm">
                        {preparationPlan.length}-Day Roadmap
                      </h1>
                    </div>

                    <div className="space-y-3">
                      {preparationPlan.map((day, dayIndex) => {
                        const completion = dayCompletion(day, dayIndex);

                        return (
                          <div
                            key={dayIndex}
                            className="overflow-hidden rounded-2xl border border-white/40 bg-white/10 backdrop-blur-sm"
                          >
                            <button
                              onClick={() =>
                                setActiveDay(
                                  activeDay === dayIndex ? -1 : dayIndex,
                                )
                              }
                              className="flex w-full items-center justify-between p-4 text-left hover:bg-white/10"
                            >
                              <div className="flex items-center gap-4">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-white/15 text-xs font-semibold">
                                  {day.day}
                                </span>

                                <div>
                                  <p className="text-sm text-white">
                                    {day.focus}
                                  </p>

                                  <p className="mt-1 text-[11px] text-white/70">
                                    {completion}% complete
                                  </p>
                                </div>
                              </div>

                              <span className="text-white/80">
                                {activeDay === dayIndex ? "−" : "+"}
                              </span>
                            </button>

                            {activeDay === dayIndex && (
                              <div className="border-t border-white/25 px-5 py-4">
                                <div className="space-y-3">
                                  {day.task?.map((task, taskIndex) => {
                                    const key = `${dayIndex}-${taskIndex}`;

                                    const done = !!completedTasks[key];

                                    return (
                                      <div
                                        key={taskIndex}
                                        className="flex gap-3"
                                      >
                                        <button
                                          onClick={() =>
                                            toggleTask(dayIndex, taskIndex)
                                          }
                                          className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                            done
                                              ? "border-white bg-white text-[#06110C]"
                                              : "border-white/60"
                                          }`}
                                        >
                                          {done && <Check size={12} strokeWidth={3} />}
                                        </button>

                                        <p
                                          className={`text-sm leading-6 ${
                                            done
                                              ? "text-white/50 line-through"
                                              : "text-white/90"
                                          }`}
                                        >
                                          {task}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : currentQuestion ? (
                  /* QUESTION */

                  <div className="flex min-h-[700px] items-center">
                    <div className="mx-auto w-full max-w-3xl">
                      <div className="mb-8 flex items-center justify-between">
                        <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                          {activeSection === "technical"
                            ? "Technical"
                            : "Behavioral"}
                        </span>

                        <span className="text-xs text-white/70">
                          {activeQuestion + 1} / {questions.length}
                        </span>
                      </div>

                      <h1 className="text-2xl font-semibold leading-relaxed text-white drop-shadow-sm sm:text-3xl">
                        {currentQuestion.question}
                      </h1>

                      {/* Practiced */}

                      <button
                        onClick={() => toggleReviewed(activeQuestion)}
                        className={`mt-6 flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                          reviewed[activeSection]?.has(activeQuestion)
                            ? "border-white bg-white/25 text-white"
                            : "border-white/50 bg-white/10 text-white/85 hover:bg-white/20"
                        }`}
                      >
                        {reviewed[activeSection]?.has(activeQuestion) ? (
                          <>
                            <Check size={14} strokeWidth={3} /> Practiced
                          </>
                        ) : (
                          "Mark as practiced"
                        )}
                      </button>

                      {/* Intention */}

                      <div className="mt-8">
                        <p className="mb-3 text-xs font-medium text-white/70">
                          What interviewer is checking
                        </p>

                        <p className="text-sm leading-7 text-white/90">
                          {currentQuestion.intention}
                        </p>
                      </div>

                      {/* Answer approach */}

                      <div className="mt-6 rounded-2xl border border-white/40 bg-white/10 p-5 backdrop-blur-sm">
                        <button
                          onClick={() => setShowApproach((prev) => !prev)}
                          className="flex w-full justify-between text-left"
                        >
                          <span className="text-xs font-medium text-white/80">
                            Answer Approach
                          </span>

                          <span className="text-xs font-bold text-white">
                            {showApproach ? "Hide" : "Reveal"}
                          </span>
                        </button>

                        {showApproach && (
                          <p className="mt-4 text-sm leading-7 text-white/95">
                            {currentQuestion.answerApproach}
                          </p>
                        )}
                      </div>

                      {/* Notes */}

                      <div className="mt-6">
                        <p className="mb-2 text-xs font-medium text-white/70">
                          Your Draft Answer
                        </p>

                        <textarea
                          value={notes[noteKey] || ""}
                          onChange={(e) =>
                            setNotes((prev) => ({
                              ...prev,
                              [noteKey]: e.target.value,
                            }))
                          }
                          placeholder="Write your answer here..."
                          className="h-32 w-full resize-none rounded-2xl border border-white/50 bg-white/10 p-4 text-sm text-white outline-none backdrop-blur-sm placeholder:text-white/70 focus:border-white focus:bg-white/20"
                        />
                      </div>

                      {/* Buttons */}

                      <div className="mt-8 flex justify-between">
                        <button
                          disabled={activeQuestion === 0}
                          onClick={() => setActiveQuestion((prev) => prev - 1)}
                          className="flex items-center gap-2 rounded-xl border border-white/50 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-30"
                        >
                          <ArrowLeft size={16} /> Previous
                        </button>

                        <button
                          disabled={activeQuestion === questions.length - 1}
                          onClick={() => setActiveQuestion((prev) => prev + 1)}
                          className="flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-30"
                          style={{ background: "#06110C" }}
                        >
                          Next <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[700px] items-center justify-center text-white/80">
                    No questions available.
                  </div>
                )}
              </div>
            </main>

            {/* ================================= */}
            {/* RIGHT SIDEBAR */}
            {/* ================================= */}

            <aside className="border-t border-white/25 p-5 lg:border-l lg:border-t-0">
              <div className="sticky top-6">
                <p className="text-xs text-white/70">Interview Analysis</p>

                <h2 className="mt-2 text-xl font-bold text-white">
                  Skill Gaps
                </h2>

                <p className="mt-2 text-xs leading-5 text-white/80">
                  Areas that need improvement before your interview.
                </p>

                {/* Skill gaps */}

                <div className="mt-5 space-y-2">
                  {skillGaps.map((item, index) => (
                    <div
                      key={index}
                      className={`rounded-2xl border bg-white/10 p-3 backdrop-blur-sm ${
                        item.severity === "high"
                          ? "border-red-400/70"
                          : item.severity === "medium"
                            ? "border-amber-300/60"
                            : "border-white/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white">{item.skill}</span>

                        <span
                          className={`text-[10px] font-semibold uppercase ${
                            item.severity === "high"
                              ? "text-red-400"
                              : item.severity === "medium"
                                ? "text-amber-300"
                                : "text-white/70"
                          }`}
                        >
                          {item.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Match Score */}

                <div className="mt-8 border-t border-white/25 pt-6">
                  <p className="text-xs text-white/70">Resume Match</p>

                  <div className="mt-3 flex items-end gap-2">
                    <span className="text-5xl font-bold text-white drop-shadow-sm">
                      {data?.matchScore ?? 0}
                    </span>

                    <span className="mb-2 text-sm text-white/70">/ 100</span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{
                        width: `${data?.matchScore ?? 0}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Priority */}

                <div className="mt-8 border-t border-white/25 pt-6">
                  <p className="text-xs text-white/70">Highest Priority</p>

                  <div className="mt-4 space-y-3">
                    {skillGaps
                      .filter((item) => item.severity === "high")
                      .map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between"
                        >
                          <span className="text-sm text-white">
                            {item.skill}
                          </span>

                          <span className="text-xs font-semibold text-red-400">
                            HIGH
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Interview;