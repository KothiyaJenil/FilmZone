import mongoose from "mongoose";

const citySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    }
  },
  {
    timestamps: true,
  }
);

const stateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    cities: {
      type: [citySchema],
      default: [],
    }
  },
  {
    timestamps: true,
  }
);

stateSchema.index({ name: 1 }, { unique: true });

const State = mongoose.model("State", stateSchema);

export default State;
