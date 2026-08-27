import mongoose from "mongoose"
import { DEAL_STATUSES } from "../utils/constants.js"

const historySchema = new mongoose.Schema(
  {
    oldStatus: { type: String },
    newStatus: { type: String, required: true },
    note: { type: String },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
)

const leadSchema = new mongoose.Schema(
  {
    schoolName: { type: String, trim: true },
    board: { type: String, trim: true },
    feesText: { type: String, trim: true },
    feeMax: { type: Number },
    city: { type: String, trim: true, index: true },
    contactPerson: { type: String, trim: true },
    designation: { type: String, trim: true },
    phoneNormalized: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },
    phoneRaw: { type: String, trim: true },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      index: true,
    },
    dateOfCall: { type: Date },
    actionTaken: { type: String, trim: true },
    followUpDate: { type: Date, index: true },
    comment1: { type: String, trim: true },
    comment2: { type: String, trim: true },
    comment3: { type: String, trim: true },
    dealStatus: {
      type: String,
      enum: DEAL_STATUSES,
      default: "New",
      index: true,
    },
    category: {
      type: String,
      trim: true,
      index: true,
    },
    distance: { type: String, trim: true },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true }
)

leadSchema.index({ schoolName: "text", contactPerson: "text" })

export const Lead = mongoose.model("Lead", leadSchema)
