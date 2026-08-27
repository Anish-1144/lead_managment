import mongoose from "mongoose"
import { CATEGORIES } from "../utils/constants.js"

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

export const Category = mongoose.model("Category", categorySchema)

/** Ensure Premium / Mid-Range / Budget / Fee Not Listed exist */
export async function ensureDefaultCategories() {
  for (const name of CATEGORIES) {
    await Category.updateOne(
      { name },
      { $setOnInsert: { name, isDefault: true } },
      { upsert: true }
    )
  }
}
