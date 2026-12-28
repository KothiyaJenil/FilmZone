
import AsyncHandler from "../utils/AsyncHandler.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";
import TheatreRegistration from "../models/TheatreRegistration.model.js";

export const registerTheater = AsyncHandler(async (req, res) => {
  const {
    theatreName,
    brandName,
    totalScreens,
    description,
    city,
    state,
    address,
    pincode,
    contactName,
    contactEmail,
    contactPhone,
    amenities,
    gstNumber,
    licenseNumber,
  } = req.body;

  // Prevent duplicate pending application for same theatre name + city by same user
  const existing = await TheatreRegistration.findOne({
    owner: req.user._id,
    theatreName: String(theatreName || "").trim(),
    city: String(city || "").trim(),
    status: { $in: ["pending", "approved"] },
  });

  if (existing) {
    throw new ApiError(
      409,
      existing.status === "approved"
        ? "This theatre is already approved on FilmZone"
        : "You already have a pending application for this theatre"
    );
  }


  const theater = await TheatreRegistration.create({
    theatreName,
    brandName,
    totalScreens: Number(totalScreens),
    description,
    city,
    state,
    address,
    pincode,
    contactName,
    contactEmail,
    contactPhone,
    amenities: Array.isArray(amenities) ? amenities : [],
    gstNumber,
    licenseNumber,
    owner: req.user._id,
    status: "pending",
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      "Theatre application submitted successfully",
      { theater }
    )
  );
});

export const getMyTheaterApplications = AsyncHandler(async (req, res) => {
  const theaters = await TheatreRegistration.find({ owner: req.user._id })
    .sort({ createdAt: -1 })
    .select("-__v");

  return res.status(200).json(
    new ApiResponse(200, "Applications fetched successfully", { theaters })
  );
});
