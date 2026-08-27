import mongoose from "mongoose"

const duplicateFlagSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    matchedLeadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
    },
    matchType: {
      type: String,
      enum: ["phone", "email"],
      required: true,
    },
    resolved: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Context from the skipped import row for review
    incoming: {
      schoolName: String,
      category: String,
      phoneRaw: String,
      email: String,
    },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
)

export const DuplicateFlag = mongoose.model("DuplicateFlag", duplicateFlagSchema)
