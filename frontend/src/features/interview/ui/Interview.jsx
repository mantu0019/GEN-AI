 
import { useEffect, useMemo, useState } from "react";
import { useInterview } from "../hooks/useInterview";
import { useParams } from "react-router";
import { ArrowLeft, ArrowRight, Check, Download } from "lucide-react";

// Notion-inspired light theme
const glassCard = {
  background: "#FFFFFF",
  border: "1px solid #E7E7E3",
};

const Background = () => null;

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
        throw new Error("Interview ID not found.");
      }

      setIsGeneratingResume(true);

      // API se PDF Blob receive karo
      const pdfBlob = await generatedResumePdfByUser(interviewId);

      // Validate response
      if (!(pdfBlob instanceof Blob) || pdfBlob.size === 0) {
        throw new Error("Invalid or empty PDF received from server.");
      }

      // PDF MIME type validate karo
      const blob =
        pdfBlob.type === "application/pdf"
          ? pdfBlob
          : new Blob([pdfBlob], { type: "application/pdf" });

      // Download URL create karo
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "JobPilot-Resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      // URL cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (error) {
      console.error("Resume download failed:", error);

      alert(
        error?.message || "Unable to download resume. Please try again.",
      );
    } finally {
      setIsGeneratingResume(false);
    }
  };

  // --------------------------------
  // LOADING / EMPTY
  // --------------------------------

  if (!interviewData) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-[#F7F7F5] text-[#202020]">
        <Background />

        <div className="relative z-10 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#E0E9E1] border-t-[#477A5B]" />

          <p className="text-sm font-medium tracking-wide text-[#202020]">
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
    `w-full rounded-xl border px-3.5 py-3 text-left text-[13px] font-medium transition-all ${
      active
        ? "border-[#DCE8DE] bg-[#EAF2EC] text-[#386448]"
        : "border-transparent text-[#626B63] hover:bg-[#F5F8F5] hover:text-[#202020]"
    }`;

  return (
    <main className="relative min-h-screen bg-[#F7F7F5] text-[#202020]">
      <Background />

      <div className="relative z-10 mx-auto max-w-[1500px] p-3 sm:p-5 lg:p-8">
        {/* MAIN CARD */}

        <div
          className="overflow-hidden rounded-[24px] border border-[#E7E7E3] shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
          style={glassCard}
        >
          <div className="grid min-h-[750px] grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)_290px]">
            {/* LEFT SIDEBAR */}

            <aside className="border-b border-[#E7E7E3] lg:border-b-0 lg:border-r">
              <div className="flex h-full flex-col p-5">
                {/* BRAND */}

                <div className="mb-6 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E7E3] bg-[#F5F8F5]">
                    <span className="text-lg font-bold text-[#477A5B]">J</span>
                  </div>

                  <span className="text-lg font-bold tracking-tight text-[#202020]">
                    JobPilot AI
                  </span>
                </div>

                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-[#787878]">Interview</p>

                    <h1 className="mt-1 text-sm font-semibold text-[#202020]">
                      {data?.title || "Interview Plan"}
                    </h1>
                  </div>

                  <span className="text-[11px] text-[#626B63]">
                    {overallProgress}%
                  </span>
                </div>

                {/* PROGRESS */}

                <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-[#F5F8F5]">
                  <div
                    className="h-full rounded-full bg-[#477A5B] transition-all duration-500"
                    style={{
                      width: `${overallProgress}%`,
                    }}
                  />
                </div>

                {/* NAVIGATION */}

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

                {/* QUESTIONS */}

                {activeSection !== "roadmap" && (
                  <div className="mt-8 flex min-h-0 flex-1 flex-col">
                    <div className="mb-3 flex justify-between">
                      <p className="text-xs font-medium text-[#626B63]">
                        Questions
                      </p>

                      <p className="text-[11px] text-[#787878]">
                        {sectionProgress(activeSection).done}/
                        {sectionProgress(activeSection).total}
                      </p>
                    </div>

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search questions..."
                      className="mb-3 w-full rounded-xl border border-[#E7E7E3] bg-[#FAFAF9] px-3.5 py-2.5 text-xs text-[#202020] outline-none placeholder:text-[#929292] focus:border-[#477A5B] focus:bg-white"
                    />

                    <div className="max-h-[380px] space-y-1 overflow-y-auto pr-1">
                      {filteredQuestions.map((item) => (
                        <button
                          key={item._index}
                          onClick={() => setActiveQuestion(item._index)}
                          className={`w-full rounded-xl px-3 py-2 text-left text-xs transition ${
                            activeQuestion === item._index
                              ? "bg-[#EAF2EC] text-[#386448]"
                              : "text-[#787878] hover:bg-[#FAFAF9]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                reviewed[activeSection]?.has(item._index)
                                  ? "bg-[#477A5B]"
                                  : "bg-[#DCDCD6]"
                              }`}
                            />
                            Question {item._index + 1}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* RESUME DOWNLOAD */}

                <button
                  disabled={isGeneratingResume}
                  onClick={handleResumeDownload}
                  className="mt-6 flex h-[50px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#477A5B] bg-[#477A5B] text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(71,122,91,0.12)] transition-all duration-300 hover:bg-[#386448] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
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

            {/* MAIN CONTENT */}

            <main className="min-w-0">
              <div className="min-h-[750px] p-5 sm:p-8">
                {/* ROADMAP */}

                {activeSection === "roadmap" ? (
                  <div className="mx-auto max-w-3xl">
                    <div className="mb-8">
                      <p className="text-xs text-[#787878]">
                        AI Preparation Plan
                      </p>

                      <h1 className="mt-2 text-[30px] font-bold tracking-tight text-[#202020]">
                        {preparationPlan.length}-Day Roadmap
                      </h1>
                    </div>

                    <div className="space-y-3">
                      {preparationPlan.map((day, dayIndex) => {
                        const completion = dayCompletion(day, dayIndex);

                        return (
                          <div
                            key={dayIndex}
                            className="overflow-hidden rounded-2xl border border-[#E7E7E3] bg-white"
                          >
                            <button
                              onClick={() =>
                                setActiveDay(
                                  activeDay === dayIndex ? -1 : dayIndex,
                                )
                              }
                              className="flex w-full items-center justify-between p-4 text-left transition hover:bg-[#FAFAF9]"
                            >
                              <div className="flex items-center gap-4">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E0E9E1] bg-[#EAF2EC] text-xs font-semibold text-[#477A5B]">
                                  {day.day}
                                </span>

                                <div>
                                  <p className="text-sm font-medium text-[#202020]">
                                    {day.focus}
                                  </p>

                                  <p className="mt-1 text-[11px] text-[#787878]">
                                    {completion}% complete
                                  </p>
                                </div>
                              </div>

                              <span className="text-[#477A5B]">
                                {activeDay === dayIndex ? "−" : "+"}
                              </span>
                            </button>

                            {activeDay === dayIndex && (
                              <div className="border-t border-[#E7E7E3] px-5 py-4">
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
                                              ? "border-[#477A5B] bg-[#477A5B] text-white"
                                              : "border-[#DCDCD6] bg-white"
                                          }`}
                                        >
                                          {done && (
                                            <Check size={12} strokeWidth={3} />
                                          )}
                                        </button>

                                        <p
                                          className={`text-sm leading-6 ${
                                            done
                                              ? "text-[#A1A1AA] line-through"
                                              : "text-[#444444]"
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
                        <span className="rounded-full border border-[#E0E9E1] bg-[#EAF2EC] px-3.5 py-1 text-xs font-medium text-[#477A5B]">
                          {activeSection === "technical"
                            ? "Technical"
                            : "Behavioral"}
                        </span>

                        <span className="text-xs text-[#787878]">
                          {activeQuestion + 1} / {questions.length}
                        </span>
                      </div>

                      <h1 className="text-2xl font-semibold leading-relaxed text-[#202020] sm:text-3xl">
                        {currentQuestion.question}
                      </h1>

                      {/* PRACTICED */}

                      <button
                        onClick={() => toggleReviewed(activeQuestion)}
                        className={`mt-6 flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                          reviewed[activeSection]?.has(activeQuestion)
                            ? "border-[#477A5B] bg-[#EAF2EC] text-[#386448]"
                            : "border-[#E7E7E3] bg-white text-[#626B63] hover:bg-[#F5F8F5]"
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

                      {/* INTENTION */}

                      <div className="mt-8">
                        <p className="mb-3 text-xs font-medium text-[#787878]">
                          What interviewer is checking
                        </p>

                        <p className="text-sm leading-7 text-[#444444]">
                          {currentQuestion.intention}
                        </p>
                      </div>

                      {/* ANSWER APPROACH */}

                      <div className="mt-6 rounded-2xl border border-[#E7E7E3] bg-white p-5">
                        <button
                          onClick={() => setShowApproach((prev) => !prev)}
                          className="flex w-full justify-between text-left"
                        >
                          <span className="text-xs font-semibold text-[#626B63]">
                            Answer Approach
                          </span>

                          <span className="text-xs font-bold text-[#477A5B]">
                            {showApproach ? "Hide" : "Reveal"}
                          </span>
                        </button>

                        {showApproach && (
                          <p className="mt-4 text-sm leading-7 text-[#303030]">
                            {currentQuestion.answerApproach}
                          </p>
                        )}
                      </div>

                      {/* NOTES */}

                      <div className="mt-6">
                        <p className="mb-2 text-xs font-medium text-[#787878]">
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
                          className="h-32 w-full resize-none rounded-2xl border border-[#E7E7E3] bg-[#FAFAF9] p-4 text-sm text-[#202020] outline-none placeholder:text-[#929292] focus:border-[#477A5B] focus:bg-white"
                        />
                      </div>

                      {/* BUTTONS */}

                      <div className="mt-8 flex justify-between">
                        <button
                          disabled={activeQuestion === 0}
                          onClick={() => setActiveQuestion((prev) => prev - 1)}
                          className="flex items-center gap-2 rounded-xl border border-[#E7E7E3] bg-white px-4 py-2.5 text-sm font-medium text-[#444444] transition hover:bg-[#F5F8F5] disabled:opacity-30"
                        >
                          <ArrowLeft size={16} /> Previous
                        </button>

                        <button
                          disabled={activeQuestion === questions.length - 1}
                          onClick={() => setActiveQuestion((prev) => prev + 1)}
                          className="flex items-center gap-2 rounded-xl border border-[#477A5B] bg-[#477A5B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#386448] active:scale-[0.99] disabled:opacity-30"
                        >
                          Next <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[700px] items-center justify-center text-[#626B63]">
                    No questions available.
                  </div>
                )}
              </div>
            </main>

            {/* RIGHT SIDEBAR */}

            <aside className="border-t border-[#E7E7E3] p-5 lg:border-l lg:border-t-0">
              <div className="sticky top-6">
                <p className="text-xs text-[#787878]">
                  Interview Analysis
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#202020]">
                  Skill Gaps
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#626B63]">
                  Areas that need improvement before your interview.
                </p>

                {/* SKILL GAPS */}

                <div className="mt-5 space-y-2">
                  {skillGaps.map((item, index) => (
                    <div
                      key={index}
                      className={`rounded-xl border bg-white p-3 ${
                        item.severity === "high"
                          ? "border-red-200"
                          : item.severity === "medium"
                            ? "border-amber-200"
                            : "border-[#E7E7E3]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-[#202020]">
                          {item.skill}
                        </span>

                        <span
                          className={`text-[10px] font-semibold uppercase ${
                            item.severity === "high"
                              ? "text-red-600"
                              : item.severity === "medium"
                                ? "text-amber-600"
                                : "text-[#787878]"
                          }`}
                        >
                          {item.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* MATCH SCORE */}

                <div className="mt-8 border-t border-[#E7E7E3] pt-6">
                  <p className="text-xs text-[#787878]">Resume Match</p>

                  <div className="mt-3 flex items-end gap-2">
                    <span className="text-5xl font-bold text-[#202020]">
                      {data?.matchScore ?? 0}
                    </span>

                    <span className="mb-2 text-sm text-[#787878]">
                      / 100
                    </span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EAF2EC]">
                    <div
                      className="h-full rounded-full bg-[#477A5B]"
                      style={{
                        width: `${data?.matchScore ?? 0}%`,
                      }}
                    />
                  </div>
                </div>

                {/* PRIORITY */}

                <div className="mt-8 border-t border-[#E7E7E3] pt-6">
                  <p className="text-xs text-[#787878]">Highest Priority</p>

                  <div className="mt-4 space-y-3">
                    {skillGaps
                      .filter((item) => item.severity === "high")
                      .map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between"
                        >
                          <span className="text-sm text-[#202020]">
                            {item.skill}
                          </span>

                          <span className="text-xs font-semibold text-red-600">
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
 