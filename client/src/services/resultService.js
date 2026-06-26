import api from "../lib/axios";

export const saveResult = async ({ quizId, score, totalQuestions, percentage }) => {
  const response = await api.post("/result", {
    quizId,
    score,
    totalQuestions,
    percentage,
  });
  return response.data;
};

export const getResults = async () => {
  const response = await api.get("/result");
  return response.data;
};
