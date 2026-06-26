import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: {
      type: [String],
      required: true,
      validate: (arr) => Array.isArray(arr) && arr.length >= 2,
    },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
    source: {
      type: String,
      enum: ["topic", "file"],
      default: "topic",
    },
    questions: {
      type: [questionSchema],
      required: true,
      validate: (arr) => Array.isArray(arr) && arr.length > 0,
    },
  },
  { timestamps: true }
);

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;
