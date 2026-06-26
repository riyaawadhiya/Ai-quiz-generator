import { Router } from "express";
import {
  saveResult,
  getAllResults,
  getResultById,
} from "../controllers/result.controller.js";

const router = Router();

router.post("/", saveResult);
router.get("/", getAllResults);
router.get("/:id", getResultById);

export default router;
