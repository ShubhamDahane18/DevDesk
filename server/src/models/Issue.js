import mongoose from "mongoose";

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved"],
      default: "Open",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    category: {
      type: String,
      enum: ["Frontend", "Backend", "Database", "DevOps", "Other"],
      default: "Other",
    },
  },
  { timestamps: true },
);

issueSchema.index({ updatedAt: -1 });
issueSchema.index({ status: 1, updatedAt: -1 });
issueSchema.index({ priority: 1, updatedAt: -1 });
issueSchema.index({ category: 1, updatedAt: -1 });

const Issue = mongoose.model("Issue", issueSchema);

export default Issue;
