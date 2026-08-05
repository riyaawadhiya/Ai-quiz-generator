import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    extension: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    extractedText: { type: String, required: true },
    // Raw bytes are optional. Only small files (<=10MB) ever reach here (enforced
    // by upload.middleware.js), so this stays well under MongoDB's 16MB/document
    // BSON limit. Remove this field entirely if you never need to re-download
    // the original file later.
    rawFile: { type: Buffer, select: false },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", default: null },
  },
  { timestamps: true }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;