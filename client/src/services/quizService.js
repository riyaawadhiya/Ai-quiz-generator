import api from "../lib/axios";

// Generate quiz from topic
export const generateQuiz = async ({ topic, difficulty, count }) => {
  const response = await api.post("/quiz/generate", { topic, difficulty, count });
  return response.data;
};

// Generate quiz from an uploaded file (raw file sent as multipart/form-data,
// so the backend can parse PDF/DOCX/XLSX properly instead of receiving
// garbled client-side text).
export const generateQuizFromFile = async ({ file, difficulty, count }) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("difficulty", difficulty);
  formData.append("count", count);

  const response = await api.post("/quiz/generate-from-file", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// Get quiz by ID
export const getQuizById = async (id) => {
  const response = await api.get(`/quiz/${id}`);
  return response.data;
};