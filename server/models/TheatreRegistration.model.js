
import { Schema, model } from "mongoose";

const theatreRegistrationSchema = new Schema(
  {
    theatreName: {
      type: String,
      required: [true, "Theatre name is required"],
      trim: true,
    },

    brandName: {
      type: String,
      trim: true,
      default: "",
    },

    totalScreens: {
      type: Number,
      required: [true, "Total screens are required"],
      min: [1, "At least one screen is required"],
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },

    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
    },

    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },

    pincode: {
      type: String,
      required: [true, "Pincode is required"],
      trim: true,
      match: [
        /^[1-9][0-9]{5}$/,
        "Please enter a valid 6-digit pincode",
      ],
    },

    contactName: {
      type: String,
      required: [true, "Contact name is required"],
      trim: true,
    },

    contactEmail: {
      type: String,
      required: [true, "Contact email is required"],
      lowercase: true,
      trim: true,
    },

    contactPhone: {
      type: String,
      required: [true, "Contact phone is required"],
      trim: true,
    },

    amenities: {
      type: [String],
      default: [],
    },

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    licenseNumber: {
      type: String,
      trim: true,
      default: "",
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },

    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

theatreRegistrationSchema.index({ owner: 1 });
theatreRegistrationSchema.index({ status: 1, createdAt: -1 });

const TheatreRegistration = model(
  "TheatreRegistration",
  theatreRegistrationSchema
);

export default TheatreRegistration;
