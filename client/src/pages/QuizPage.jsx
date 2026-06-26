import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuiz } from "../context/QuizContext";
import { saveResult } from "../services/resultService";
import ProgressBar from "../components/ProgressBar";
import QuestionCard from "../components/QuestionCard";

const QuizPage = () => {
  const navigate = useNavigate();
  const { quizData, userAnswers, setUserAnswers, setResultData } = useQuiz();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!quizData || !quizData.questions?.length) {
    navigate("/");
    return null;
  }

  const questions = quizData.questions;
  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const answered = userAnswers.filter((a) => a !== null && a !== undefined).length;

  const handleSelect = (option) => {
    const updated = [...userAnswers];
    updated[currentIndex] = option;
    setUserAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < total - 1) setCurrentIndex((i) => i + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const handleSubmit = async () => {
    const unanswered = userAnswers.filter((a) => a === null || a === undefined).length;
    if (unanswered > 0 && !showConfirm) {
      setShowConfirm(true);
      return;
    }
    // Calculate score
    let score = 0;
    questions.forEach((q, i) => {
      if (userAnswers[i] === q.answer) score++;
    });
    const percentage = Math.round((score / total) * 100);

    // Save to DB (non-blocking)
    try {
      await saveResult({ quizId: quizData._id, score, totalQuestions: total, percentage });
    } catch (_) {}

    setResultData({ score, total, percentage });
    navigate("/result");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8 sm:py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="glass-card rounded-2xl px-5 py-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Topic</p>
            <p className="font-bold text-slate-800 dark:text-white">{quizData.topic}</p>
          </div>
          <div className="flex gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
              {quizData.difficulty}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300">
              {answered}/{total} Answered
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <ProgressBar current={currentIndex + 1} total={total} />
        </div>

        {/* Question */}
        <QuestionCard
          question={currentQuestion}
          selectedOption={userAnswers[currentIndex]}
          onSelectOption={handleSelect}
        />

        {/* Confirm warning */}
        {showConfirm && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-sm font-medium">
            ⚠️ You have {total - answered} unanswered question(s). Submit anyway?
          </div>
        )}

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="btn-secondary w-full sm:w-auto"
          >
            ← Previous
          </button>

          <div className="flex gap-2 flex-wrap justify-center">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => { setCurrentIndex(i); setShowConfirm(false); }}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  i === currentIndex
                    ? "bg-indigo-600 text-white scale-110 shadow-md"
                    : userAnswers[i] !== null && userAnswers[i] !== undefined
                    ? "bg-green-500 text-white"
                    : "bg-white/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-indigo-900"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {currentIndex < total - 1 ? (
            <button onClick={handleNext} className="btn-primary w-full sm:w-auto">
              Next →
            </button>
          ) : (
            <button onClick={handleSubmit} className="btn-primary w-full sm:w-auto bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
              {showConfirm ? "✓ Confirm Submit" : "Submit Quiz"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
