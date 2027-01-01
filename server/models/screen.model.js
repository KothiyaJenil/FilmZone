import mongoose from "mongoose";

const { Schema, model } = mongoose;

const seatCategorySchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },
    basePrice: {
      type: Number,
      required: true,
      min: [0, "Base price cannot be negative"],
    },
  },
  { _id: false }
);

const seatItemSchema = new Schema(
  {
    seatCode: {
      type: String,
      default: null,
      trim: true,
    },
    colIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    number: {
      type: Number,
      default: null,
      min: 1,
    },
    type: {
      type: String,
      enum: ["standard", "premium", "recliner", "wheelchair", "gap", "disabled"],
      default: "standard",
    },
    status: {
      type: String,
      enum: ["available", "locked", "booked", "disabled", "gap"],
      default: "available",
    },
  },
  { _id: false }
);

const seatRowSchema = new Schema(
  {
    rowLabel: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    rowIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    seats: {
      type: [seatItemSchema],
      default: [],
    },
  },
  { _id: false }
);

const seatLayoutSchema = new Schema(
  {
    rows: {
      type: Number,
      min: 1,
      max: 26, // A–Z
      default: 10,
    },
    cols: {
      type: Number,
      min: 1, // No hard upper limit (N columns)
      default: 14,
    },
    categories: {
      standard: {
        type: seatCategorySchema,
        default: () => ({ label: "Standard", basePrice: 180 }),
      },
      premium: {
        type: seatCategorySchema,
        default: () => ({ label: "Premium", basePrice: 280 }),
      },
      recliner: {
        type: seatCategorySchema,
        default: () => ({ label: "Recliner", basePrice: 450 }),
      },
      wheelchair: {
        type: seatCategorySchema,
        default: () => ({ label: "Wheelchair", basePrice: 180 }),
      },
    },
    grid: {
      type: [seatRowSchema],
      default: [],
    },
  },
  { _id: false }
);

const screenSchema = new Schema(
  {
    theater: {
      type: Schema.Types.ObjectId,
      ref: "Theater",
      required: true,
      index: true,
    },
    screenNumber: {
      type: Number,
      required: [true, "Screen number is required"],
      min: [1, "Screen number must be at least 1"],
    },
    name: {
      type: String,
      required: [true, "Screen name is required"],
      trim: true,
    },
    formats: {
      type: [String],
      default: ["2D"],
    },
    soundSystem: {
      type: String,
      trim: true,
      default: "Dolby Digital",
    },
    totalSeats: {
      type: Number,
      min: 0,
      default: 0,
    },
    seatLayout: {
      type: seatLayoutSchema,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "maintenance", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

screenSchema.index({ theater: 1, screenNumber: 1 }, { unique: true });

const Screen = model("Screen", screenSchema);

export default Screen;
