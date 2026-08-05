import "dotenv/config";
import dns from "dns";

dns.setDefaultResultOrder("ipv4first");

import express from "express";
import cors from "cors";
import morgan from "morgan";

import { connectDB } from "./src/config/db.js";
import quizRoutes from "./src/routes/quiz.routes.js";
import resultRoutes from "./src/routes/result.routes.js";
import { errorHandler, notFound } from "./src/middleware/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Debug Environment Variables
console.log("=================================");
console.log("PORT:", process.env.PORT);
console.log(
  "GEMINI_API_KEY:",
  process.env.GEMINI_API_KEY ? "Loaded ✅" : "Missing ❌"
);
console.log("MONGODB_URI:", process.env.MONGODB_URI ? "Loaded ✅" : "Missing ❌");
console.log("=================================");

// Connect MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Bumped limit so uploaded document text (read client-side) fits in the request body
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(morgan("dev"));

// Routes
app.use("/api/quiz", quizRoutes);
app.use("/api/result", resultRoutes);

// Root Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Quiz Generator API is running 🚀",
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    uptime: process.uptime(),
  });
});

// 404 Handler
app.use(notFound);

// Global Error Handler
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

export default app;
