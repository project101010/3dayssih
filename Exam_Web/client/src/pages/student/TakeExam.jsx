import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuestionRenderer from "../../components/QuestionRenderer";
import api from "../../utils/api";
import toast from "react-hot-toast";
import {
  FaClock,
  FaExclamationTriangle,
  FaPaperPlane,
  FaLock,
  FaInfoCircle,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

const TakeExam = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [accessCode, setAccessCode] = useState("");
  const [showAccessCodePrompt, setShowAccessCodePrompt] = useState(false);

  // Anti-cheating
  const [tabSwitches, setTabSwitches] = useState(0);
  const [fullscreenExits, setFullscreenExits] = useState(0);
  const [suspiciousActivities, setSuspiciousActivities] = useState([]);
  const [warningMessage, setWarningMessage] = useState("");
  const lastActivityTime = useRef(null);

  // -----------------------------
  // 📘 FETCH EXAM
  // -----------------------------
  useEffect(() => {
    const fetchExam = async () => {
      try {
        setLoading(true);

        // ✅ Correct backend endpoint
        const url = accessCode
          ? `/exam/student/exam/${id}?accessCode=${encodeURIComponent(accessCode)}`
          : `/exam/student/exam/${id}`;

        const res = await api.get(url);
        if (!res.data) throw new Error("Exam not found or not accessible");

        setExam(res.data);
        setTimeLeft(res.data.duration * 60 || 1800); // default 30 mins
        setShowAccessCodePrompt(false);

        // Initialize anti-cheating tracking
        lastActivityTime.current = new Date();
        setupAntiCheatingListeners();
      } catch (error) {
        console.error("Error fetching exam:", error.response?.data || error.message);

        if (error.response?.status === 403) {
          setShowAccessCodePrompt(true);
          toast.error("Invalid or missing access code");
        } else if (error.response?.status === 404) {
          toast.error("Exam not found or not assigned to you");
          navigate("/student/exams");
        } else {
          toast.error("Failed to load exam details");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
    return cleanupAntiCheatingListeners;
    // eslint-disable-next-line
  }, [id, accessCode]);

  // -----------------------------
  // ⏰ TIMER
  // -----------------------------
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit(); // Auto-submit when time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [timeLeft]);

  // -----------------------------
  // 💾 AUTO-SAVE (every 30s)
  // -----------------------------
  useEffect(() => {
    const autoSave = async () => {
      if (Object.keys(answers).length > 0) {
        try {
          const autoSaveData = {
            answers,
            cheatingFlags: {
              tabSwitches,
              fullscreenExits,
              suspiciousActivities,
            },
          };
          await api.post(`/exam/student/auto-save/${id}`, autoSaveData);
          console.log("Auto-saved answers successfully");
        } catch (error) {
          console.error("Auto-save failed:", error);
        }
      }
    };

    const interval = setInterval(autoSave, 30000);
    return () => clearInterval(interval);
  }, [answers, id, tabSwitches, fullscreenExits, suspiciousActivities]);

  // -----------------------------
  // 🧠 QUESTION NAVIGATION
  // -----------------------------
  const handleAnswerChange = (questionId, answer) =>
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));

  const handleNext = () => {
    const section = exam.sections[currentSection];
    if (currentQuestion < section.questions.length - 1) {
      setCurrentQuestion((q) => q + 1);
    } else if (currentSection < exam.sections.length - 1) {
      setCurrentSection((s) => s + 1);
      setCurrentQuestion(0);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) setCurrentQuestion((q) => q - 1);
    else if (currentSection > 0) {
      const prevSec = exam.sections[currentSection - 1];
      setCurrentSection((s) => s - 1);
      setCurrentQuestion(prevSec.questions.length - 1);
    }
  };

  // -----------------------------
  // ✅ FIXED SUBMIT HANDLER
  // -----------------------------
  const handleSubmit = async () => {
    if (submitted || !exam) return;
    setSubmitted(true);

    try {
      const submissionData = {
        answers,
        cheatingFlags: {
          tabSwitches,
          fullscreenExits,
          suspiciousActivities,
        },
      };

      // ✅ Correct backend route
      await api.post(`/exam/student/submit-exam/${exam._id}`, submissionData);

      toast.success("Exam submitted successfully!");
      navigate("/student/results");
    } catch (error) {
      console.error("Error submitting exam:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Failed to submit exam");
      setSubmitted(false);
    }
  };

  // -----------------------------
  // 🧩 ANTI-CHEATING
  // -----------------------------
  const setupAntiCheatingListeners = () => {
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("copy", blockAction);
    document.addEventListener("paste", blockAction);
    document.addEventListener("cut", blockAction);
    document.addEventListener("contextmenu", blockAction);
  };

  const cleanupAntiCheatingListeners = () => {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    document.removeEventListener("fullscreenchange", handleFullscreenChange);
    document.removeEventListener("copy", blockAction);
    document.removeEventListener("paste", blockAction);
    document.removeEventListener("cut", blockAction);
    document.removeEventListener("contextmenu", blockAction);
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      setTabSwitches((p) => p + 1);
      recordActivity("tab_switch", "Tab switched or minimized");
      showWarning("Warning: Tab switching detected!");
    }
  };

  const handleFullscreenChange = () => {
    const isFull = !!document.fullscreenElement;
    if (!isFull) {
      setFullscreenExits((p) => p + 1);
      recordActivity("fullscreen_exit", "Exited fullscreen");
      showWarning("Warning: Please return to fullscreen mode!");
    }
  };

  const blockAction = (e) => {
    e.preventDefault();
    recordActivity(e.type, "Disallowed user action");
    showWarning("Warning: Action not allowed during exam!");
  };

  const recordActivity = (type, desc) =>
    setSuspiciousActivities((prev) => [...prev, { type, desc, time: new Date() }]);

  const showWarning = (msg) => {
    setWarningMessage(msg);
    setTimeout(() => setWarningMessage(""), 4000);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // -----------------------------
  // RENDER STATES
  // -----------------------------
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600">Loading exam...</p>
      </div>
    );

  if (showAccessCodePrompt)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
          <FaLock className="mx-auto text-4xl mb-3 text-gray-400" />
          <h2 className="text-xl font-semibold mb-3">Access Code Required</h2>
          <input
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            placeholder="Enter access code"
            className="w-full border p-3 rounded mb-4"
          />
          <button
            onClick={() => setShowAccessCodePrompt(false)}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Continue
          </button>
        </div>
      </div>
    );

  if (!exam)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        <FaExclamationTriangle className="text-red-500 text-3xl mr-2" />
        Exam not found.
      </div>
    );

  if (submitted)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        <FaPaperPlane className="text-blue-500 text-3xl mr-2 animate-pulse" />
        Submitting exam...
      </div>
    );

  // -----------------------------
  // MAIN RENDER
  // -----------------------------
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        {warningMessage && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 mb-4 rounded-lg flex items-center">
            <FaExclamationTriangle className="mr-2" /> {warningMessage}
          </div>
        )}

        {/* HEADER */}
        <div className="bg-white p-6 rounded-lg shadow mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">{exam.title}</h1>
          <div className="flex items-center bg-red-50 px-4 py-2 rounded-lg">
            <FaClock className="text-red-500 mr-2" />
            <span className="font-semibold text-red-700">
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* INSTRUCTIONS */}
        {exam.instructions && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded mb-6 flex">
            <FaInfoCircle className="text-blue-500 mr-3 mt-1" />
            <p className="text-sm text-blue-700">{exam.instructions}</p>
          </div>
        )}

        {/* QUESTIONS */}
        <div className="bg-white p-6 rounded-lg shadow">
          <QuestionRenderer
            question={exam.sections[currentSection].questions[currentQuestion]}
            onAnswerChange={(ans) =>
              handleAnswerChange(
                exam.sections[currentSection].questions[currentQuestion]._id,
                ans
              )
            }
            answer={
              answers[
                exam.sections[currentSection].questions[currentQuestion]._id
              ]
            }
          />

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8">
            <button
              onClick={handlePrev}
              disabled={currentSection === 0 && currentQuestion === 0}
              className="flex items-center px-5 py-2 bg-gray-500 text-white rounded disabled:opacity-50"
            >
              <FaChevronLeft className="mr-2" /> Previous
            </button>

            {currentSection === exam.sections.length - 1 &&
            currentQuestion ===
              exam.sections[currentSection].questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                className="flex items-center px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                <FaPaperPlane className="mr-2" /> Submit
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Next <FaChevronRight className="ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeExam;
