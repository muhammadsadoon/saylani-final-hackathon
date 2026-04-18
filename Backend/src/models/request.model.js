import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    urgency: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["open", "completed"],
      default: "open",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    helpers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    aiSummary: {
      type: String,
      default: "",
      trim: true,
    },
    aiMeta: {
      suggestedCategory: String,
      suggestedTags: [String],
      detectedUrgency: String,
      rewriteSuggestion: String,
    },
  },
  {
    timestamps: true,
  },
);

const RequestModel = mongoose.model("Request", requestSchema);
export default RequestModel;
