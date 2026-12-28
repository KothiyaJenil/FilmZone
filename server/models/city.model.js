import { Schema, model } from "mongoose";

const citySchema = new Schema(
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

const stateSchema = new Schema(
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

const State = model("State", stateSchema);

export default State;
