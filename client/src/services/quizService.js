import api from "../lib/axios";

// Generate quiz from topic
export const generateQuiz = async ({ topic, difficulty, count }) => {
  const response = await api.post("/quiz/generate", { topic, difficulty, count });
  return response.data;
};

// Generate quiz from uploaded file text
export const generateQuizFromFile = async ({ content, difficulty, count }) => {
  const response = await api.post("/quiz/generate-from-file", {
    content,
    difficulty,
    count,
  });
  return response.data;
};

// Get quiz by ID
export const getQuizById = async (id) => {
  const response = await api.get(`/quiz/${id}`);
  return response.data;
};
