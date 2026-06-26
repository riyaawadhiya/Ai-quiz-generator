import { createContext, useContext, useState, useCallback } from "react";

const QuizContext = createContext(null);

export const QuizProvider = ({ children }) => {
  const [quizData, setQuizData] = useState(null); // { _id, topic, difficulty, questions: [...] }
  const [quizConfig, setQuizConfig] = useState(null); // { topic, difficulty, count }
  const [userAnswers, setUserAnswers] = useState([]); // array of selected option strings, indexed by question
  const [resultData, setResultData] = useState(null); // { score, total, percentage }

  const resetQuiz = useCallback(() => {
    setQuizData(null);
    setQuizConfig(null);
    setUserAnswers([]);
    setResultData(null);
  }, []);

  const value = {
    quizData,
    setQuizData,
    quizConfig,
    setQuizConfig,
    userAnswers,
    setUserAnswers,
    resultData,
    setResultData,
    resetQuiz,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
};

export const useQuiz = () => {
  const ctx = useContext(QuizContext);
  if (!ctx) {
    throw new Error("useQuiz must be used within a QuizProvider");
  }
  return ctx;
};
