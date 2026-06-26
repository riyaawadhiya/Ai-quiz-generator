import { useNavigate } from "react-router-dom";
import { useQuiz } from "../context/QuizContext";
import ResultCard from "../components/ResultCard";

const getMessage = (pct) => {
  if (pct === 100) return { text: "Perfect Score! You're a true expert! 🏆", color: "text-yellow-500" };
  if (pct >= 80) return { text: "Excellent Work! Outstanding performance! 🌟", color: "text-green-500" };
  if (pct >= 60) return { text: "Good Job! Solid understanding! 👍", color: "text-blue-500" };
  if (pct >= 40) return { text: "Keep Going! Room to improve. 📚", color: "text-orange-500" };
  return { text: "Keep Practicing! You'll get there! 💪", color: "text-red-500" };
};

const ResultPage = () => {
  const navigate = useNavigate();
  const { quizData, userAnswers, resultData, resetQuiz, setUserAnswers } = useQuiz();

  if (!resultData || !quizData) {
    navigate("/");
    return null;
  }

  const { score, total, percentage } = resultData;
  const { text, color } = getMessage(percentage);
  const wrong = total - score;
  const unanswered = userAnswers.filter((a) => a === null || a === undefined).length;

  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const strokeColor =
    percentage >= 80 ? "#22c55e" : percentage >= 60 ? "#3b82f6" : percentage >= 40 ? "#f97316" : "#ef4444";

  const handleRetake = () => {
    setUserAnswers(new Array(quizData.questions.length).fill(null));
    navigate("/quiz");
  };

  const handleNewQuiz = () => {
    resetQuiz();
    navigate("/");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8 sm:py-12">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Score Card */}
        <div className="glass-card rounded-2xl p-6 sm:p-8 text-center animate-slide-up">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mb-6">
            Quiz Results
          </h2>

          {/* Circular score */}
          <div className="flex justify-center mb-6">
            <div className="relative w-36 h-36">
              <svg className="-rotate-90" width="144" height="144" viewBox="0 0 144 144">
                <circle cx="72" cy="72" r="54" stroke="#e2e8f0" strokeWidth="10" fill="none" className="dark:stroke-slate-700" />
                <circle
                  cx="72" cy="72" r="54"
                  stroke={strokeColor} strokeWidth="10" fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s ease-out" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{percentage}%</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Score</span>
              </div>
            </div>
          </div>

          <p className={`text-xl font-bold mb-6 ${color}`}>{text}</p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { label: "Total", value: total, color: "text-slate-700 dark:text-slate-200" },
              { label: "Correct", value: score, color: "text-green-600 dark:text-green-400" },
              { label: "Wrong", value: wrong, color: "text-red-500 dark:text-red-400" },
              { label: "Skipped", value: unanswered, color: "text-amber-500 dark:text-amber-400" },
            ].map((s) => (
              <div key={s.label} className="bg-white/60 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={handleRetake} className="btn-secondary">
              🔄 Retake Quiz
            </button>
            <button onClick={handleNewQuiz} className="btn-primary">
              ✨ New Quiz
            </button>
          </div>
        </div>

        {/* Detailed Review */}
        <div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4 px-1">
            📋 Detailed Review
          </h3>
          <div className="space-y-4">
            {quizData.questions.map((q, i) => (
              <ResultCard key={i} question={q} userAnswer={userAnswers[i]} index={i} />
            ))}
          </div>
        </div>

        {/* Bottom actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pb-4">
          <button onClick={handleRetake} className="btn-secondary">🔄 Retake Quiz</button>
          <button onClick={handleNewQuiz} className="btn-primary">✨ New Quiz</button>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
