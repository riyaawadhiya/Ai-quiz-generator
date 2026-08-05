import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuiz } from "../context/QuizContext";
import { generateQuiz, generateQuizFromFile } from "../services/quizService";
import Loader from "../components/Loader";

const ACCEPTED_TYPES = [".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".txt",
  ".md",
  ".csv",
  ".html",
  ".json"]

const LandingPage = () => {
  const navigate = useNavigate();
  const { setQuizData, setQuizConfig, setUserAnswers, resetQuiz } = useQuiz();

  // Topic tab state
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(5);

  // Upload tab state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadContent, setUploadContent] = useState("");
  const [uploadDifficulty, setUploadDifficulty] = useState("Medium");
  const [uploadCount, setUploadCount] = useState(5);
  const [isDragging, setIsDragging] = useState(false);

  // Shared state
  const [activeTab, setActiveTab] = useState("topic"); // "topic" | "upload"
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaderMsg, setLoaderMsg] = useState("Generating your quiz with AI...");

  const fileInputRef = useRef(null);

  const readFileAsText = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });

const handleFileSelect = (file) => {
  if (!file) return;
  const ext = "." + file.name.split(".").pop().toLowerCase();
  if (!ACCEPTED_TYPES.includes(ext)) {
    setError(`Unsupported file type. Please upload: ${ACCEPTED_TYPES.join(", ")}`);
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    setError("File too large. Maximum allowed size is 10MB.");
    return;
  }
  setUploadFile(file);
  setError("");
};

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleTopicGenerate = async (e) => {
    e.preventDefault();
    setError("");
    if (!topic.trim()) {
      setError("Please enter a topic to generate a quiz.");
      return;
    }
    try {
      setLoaderMsg("Generating your quiz with AI...");
      setLoading(true);
      resetQuiz();
      setQuizConfig({ topic: topic.trim(), difficulty, count: Number(count) });
      const data = await generateQuiz({ topic: topic.trim(), difficulty, count: Number(count) });
      const quiz = data?.data || data?.quiz || data;
      setQuizData(quiz);
      setUserAnswers(new Array(quiz.questions.length).fill(null));
      navigate("/quiz");
    } catch (err) {
      setError(err?.message || "Failed to generate quiz. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadGenerate = async (e) => {
  e.preventDefault();
  setError("");
  if (!uploadFile) {
    setError("Please upload a file first.");
    return;
  }
  try {
    setLoaderMsg("Extracting and analyzing your document...");
    setLoading(true);
    resetQuiz();

    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("difficulty", uploadDifficulty);
    formData.append("count", Number(uploadCount));

const data = await generateQuizFromFile({
  file: uploadFile,
  difficulty: uploadDifficulty,
  count: Number(uploadCount),
});

const quiz = data?.data || data?.quiz || data;
    setQuizConfig({ topic: quiz.topic, difficulty: uploadDifficulty, count: Number(uploadCount) });
    setQuizData(quiz);
    setUserAnswers(new Array(quiz.questions.length).fill(null));
    navigate("/quiz");
  } catch (err) {
    setError(err?.message || "Failed to generate quiz from file. Try again.");
  } finally {
    setLoading(false);
  }
};

  if (loading) return <Loader message={loaderMsg} />;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-12 sm:py-20">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto mb-10 animate-fade-in">
        <span className="inline-block px-4 py-1.5 mb-5 rounded-full text-sm font-semibold bg-white/60 dark:bg-slate-800/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shadow-sm">
          ✨ Powered by Google Gemini AI
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-800 dark:text-white mb-5 leading-tight">
          Generate Smart Quizzes
          <span className="block bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
            on Any Topic, Instantly
          </span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Enter any topic or upload a document — our AI crafts a custom multiple-choice quiz and grades your performance in real time.
        </p>
      </div>

      {/* Tab card */}
      <div className="w-full max-w-xl glass-card rounded-2xl p-6 sm:p-8 animate-slide-up">
        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 mb-6">
          <button
            onClick={() => { setActiveTab("topic"); setError(""); }}
            className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
              activeTab === "topic"
                ? "bg-indigo-600 text-white"
                : "bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-700"
            }`}
          >
            🎯 By Topic
          </button>
          <button
            onClick={() => { setActiveTab("upload"); setError(""); }}
            className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
              activeTab === "upload"
                ? "bg-indigo-600 text-white"
                : "bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-700"
            }`}
          >
            📄 From Document
          </button>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-sm font-medium mb-4">
            {error}
          </div>
        )}

        {/* Topic form */}
        {activeTab === "topic" && (
          <form onSubmit={handleTopicGenerate} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                Quiz Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Python Programming, World History, Cricket..."
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Questions
                </label>
                <select
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                </select>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full text-lg">
              ✨ Generate Quiz
            </button>
          </form>
        )}

        {/* Upload form */}
        {activeTab === "upload" && (
          <form onSubmit={handleUploadGenerate} className="space-y-5">
            {/* Drop zone */}
            <div
              className={`upload-zone ${uploadFile ? "has-file" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{ borderColor: isDragging ? "#6366f1" : undefined }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files[0])}
              />
              {uploadFile ? (
                <div className="flex flex-col items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-indigo-500">
                    <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625z" clipRule="evenodd" />
                    <path d="M12.971 1.816A5.23 5.23 0 0114.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 013.434 1.279 9.768 9.768 0 00-6.963-6.963z" />
                  </svg>
                  <p className="font-semibold text-indigo-700 dark:text-indigo-300 text-sm">{uploadFile.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {(uploadFile.size / 1024).toFixed(1)} KB · Click to change
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-slate-400">
                    <path fillRule="evenodd" d="M11.47 2.47a.75.75 0 011.06 0l4.5 4.5a.75.75 0 01-1.06 1.06l-3.22-3.22V16.5a.75.75 0 01-1.5 0V4.81L8.03 8.03a.75.75 0 01-1.06-1.06l4.5-4.5zM3 15.75a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Drop your file here or click to browse
                  </p>
                  <p className="text-xs text-slate-400">
                    Supports: {ACCEPTED_TYPES.join(", ")}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Difficulty
                </label>
                <select
                  value={uploadDifficulty}
                  onChange={(e) => setUploadDifficulty(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Questions
                </label>
                <select
                  value={uploadCount}
                  onChange={(e) => setUploadCount(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !uploadContent}
              className="btn-primary w-full text-lg"
            >
              📄 Generate from Document
            </button>
          </form>
        )}
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl w-full mt-12 animate-fade-in">
        {[
          { icon: "🤖", title: "AI Generated", desc: "Unique questions powered by Gemini AI" },
          { icon: "📄", title: "Upload Docs", desc: "Quiz from your own files and notes" },
          { icon: "⚡", title: "Instant Results", desc: "Get scored feedback immediately" },
        ].map((f) => (
          <div key={f.title} className="glass-card rounded-xl p-5 text-center">
            <div className="text-3xl mb-2">{f.icon}</div>
            <h3 className="font-bold text-slate-800 dark:text-white mb-1">{f.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LandingPage;
