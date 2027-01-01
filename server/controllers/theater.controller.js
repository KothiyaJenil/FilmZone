import AsyncHandler from "../utils/AsyncHandler.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";

import User from "../models/user.model.js";


import { theaterApprovedTemplate, theaterRejectedTemplate, theaterSuspendedTemplate, } from "../utils/emailTemplates.js";
import { sendEmail } from "../service/mail.service.js";
import Theater from "../models/theatre.model.js";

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
  const existing = await Theater.findOne({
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

  const cleanedGst = String(gstNumber || "").trim().toUpperCase();
  const cleanedLicense = String(licenseNumber || "").trim();

  if (!cleanedGst) {
    throw new ApiError(400, "GST number is required");
  }
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(cleanedGst)) {
    throw new ApiError(400, "Please enter a valid 15-character GST number");
  }
  if (!cleanedLicense) {
    throw new ApiError(400, "Cinema license number is required");
  }

  const theater = await Theater.create({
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
    gstNumber: cleanedGst,
    licenseNumber: cleanedLicense,
    owner: req.user._id,
    status: "pending",
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      "Theater application submitted successfully",
      { theater }
    )
  );
});


export const getTheaterApprovals = AsyncHandler(async (req, res) => {
  const status = String(req.query.status || "pending").trim().toLowerCase();
  const search = String(req.query.search || "").trim();

  const filter = {};
  if (["pending", "approved", "rejected", "suspended"].includes(status)) {
    filter.status = status;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { theatreName: { $regex: escaped, $options: "i" } },
      { city: { $regex: escaped, $options: "i" } },
      { state: { $regex: escaped, $options: "i" } },
      { contactEmail: { $regex: escaped, $options: "i" } },
      { contactName: { $regex: escaped, $options: "i" } },
    ];
  }

  const [theaters, pendingCount] = await Promise.all([
    Theater.find(filter)
      .populate("owner", "username email profilePicture role")
      .sort({ createdAt: -1 })
      .select("-__v"),
    Theater.countDocuments({ status: "pending" }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, "Theatre applications fetched successfully", {
      theaters,
      pendingCount,
    })
  );
});

export const approveTheater = AsyncHandler(async (req, res) => {
  const { id } = req.params;

  const theater = await Theater.findById(id);
  if (!theater) {
    throw new ApiError(404, "Theatre application not found");
  }

  if (theater.status === "approved") {
    throw new ApiError(409, "This theatre is already approved");
  }

  theater.status = "approved";
  theater.rejectionReason = "";
  theater.approvedBy = req.user._id;
  theater.approvedAt = new Date();
  await theater.save();

  // Promote owner MOVIEGOER -> THEATER_ADMIN
  const owner = await User.findById(theater.owner);
  if (owner && owner.role === "MOVIEGOER") {
    owner.role = "THEATER_ADMIN";
    await owner.save();
  }

  // Send approval email (non-blocking — don't fail DB update if email fails)
  const portalUrl = `${ process.env.HOST_CLIENT_URI || process.env.CLIENT_URI || "http://localhost:5173" }/theater-admin/dashboard`;
  try {
    await sendEmail({
      to: theater.contactEmail,
      subject: `Approved: ${ theater.theatreName } is now live on FilmZone!`,
      html: theaterApprovedTemplate({
        contactName: theater.contactName,
        theatreName: theater.theatreName,
        city: theater.city,
        state: theater.state,
        totalScreens: theater.totalScreens,
        portalUrl,
      }),
    });
  } catch (mailErr) {
    console.error("Approval email failed:", mailErr.message);
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      "Theatre approved and owner granted Theater Admin role",
      { theater }
    )
  );
});

export const rejectTheater = AsyncHandler(async (req, res) => {
  const { id } = req.params;
  const reason = String(req.body?.rejectionReason || "").trim();

  if (!reason) {
    throw new ApiError(400, "Rejection reason is required");
  }

  const theater = await Theater.findById(id);
  if (!theater) {
    throw new ApiError(404, "Theatre application not found");
  }

  theater.status = "rejected";
  theater.rejectionReason = reason;
  theater.approvedBy = req.user._id;
  theater.approvedAt = null;
  await theater.save();

  // Send rejection email
  try {
    await sendEmail({
      to: theater.contactEmail,
      subject: `Update on your FilmZone application: ${ theater.theatreName }`,
      html: theaterRejectedTemplate({
        contactName: theater.contactName,
        theatreName: theater.theatreName,
        city: theater.city,
        state: theater.state,
        rejectionReason: reason,
      }),
    });
  } catch (mailErr) {
    console.error("Rejection email failed:", mailErr.message);
  }

  return res.status(200).json(
    new ApiResponse(200, "Theatre application rejected", {
      theater,
    })
  );
});


export const suspendTheater = AsyncHandler(async (req, res) => {
  const { id } = req.params;
  const reason = String(req.body?.reason || req.body?.rejectionReason || "").trim();

  if (!reason) {
    throw new ApiError(400, "Suspension reason is required");
  }

  const theater = await Theater.findById(id);
  if (!theater) {
    throw new ApiError(404, "Theatre not found");
  }

  if (theater.status !== "approved") {
    throw new ApiError(400, "Only approved theatres can be suspended");
  }

  theater.status = "suspended";
  theater.rejectionReason = reason;
  theater.approvedBy = req.user._id;
  await theater.save();

  // Send suspension email (non-blocking)
  try {
    await sendEmail({
      to: theater.contactEmail,
      subject: `Important: ${ theater.theatreName } has been suspended on FilmZone`,
      html: theaterSuspendedTemplate({
        contactName: theater.contactName,
        theatreName: theater.theatreName,
        city: theater.city,
        state: theater.state,
        reason,
      }),
    });
  } catch (mailErr) {
    console.error("Suspension email failed:", mailErr.message);
  }

  return res.status(200).json(
    new ApiResponse(200, "Theatre suspended successfully", { theater })
  );
});

export const getMyTheaterProfile = AsyncHandler(async (req, res) => {
  const theater = await Theater.findOne({ owner: req.user._id })
    .sort({ createdAt: -1 })
    .select("-__v");

  if (!theater) {
    throw new ApiError(404, "No theatre found for this account");
  }

  return res.status(200).json(
    new ApiResponse(200, "Theatre profile fetched successfully", { theater })
  );
});

export const updateMyTheaterProfile = AsyncHandler(async (req, res) => {
  const theater = await Theater.findOne({ owner: req.user._id }).sort({
    createdAt: -1,
  });

  if (!theater) {
    throw new ApiError(404, "No theatre found for this account");
  }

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

  if (theatreName !== undefined) {
    const val = String(theatreName).trim();
    if (!val) throw new ApiError(400, "Theatre name is required");
    theater.theatreName = val;
  }
  if (brandName !== undefined) theater.brandName = String(brandName).trim();
  if (totalScreens !== undefined) {
    const num = Number(totalScreens);
    if (!Number.isInteger(num) || num < 1) {
      throw new ApiError(400, "At least one screen is required");
    }
    theater.totalScreens = num;
  }
  if (description !== undefined) {
    theater.description = String(description).trim();
  }
  if (city !== undefined) {
    const val = String(city).trim();
    if (!val) throw new ApiError(400, "City is required");
    theater.city = val;
  }
  if (state !== undefined) {
    const val = String(state).trim();
    if (!val) throw new ApiError(400, "State is required");
    theater.state = val;
  }
  if (address !== undefined) {
    const val = String(address).trim();
    if (!val) throw new ApiError(400, "Address is required");
    theater.address = val;
  }
  if (pincode !== undefined) {
    const val = String(pincode).trim();
    if (!/^[1-9][0-9]{5}$/.test(val)) {
      throw new ApiError(400, "Please enter a valid 6-digit pincode");
    }
    theater.pincode = val;
  }
  if (contactName !== undefined) {
    const val = String(contactName).trim();
    if (!val) throw new ApiError(400, "Contact name is required");
    theater.contactName = val;
  }
  if (contactEmail !== undefined) {
    const val = String(contactEmail).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      throw new ApiError(400, "Please enter a valid contact email");
    }
    theater.contactEmail = val;
  }
  if (contactPhone !== undefined) {
    const val = String(contactPhone).trim();
    if (!/^[0-9+\-\s]{7,15}$/.test(val)) {
      throw new ApiError(400, "Please enter a valid contact phone");
    }
    theater.contactPhone = val;
  }
  if (amenities !== undefined) {
    theater.amenities = Array.isArray(amenities)
      ? amenities.map((a) => String(a).trim()).filter(Boolean)
      : [];
  }
  if (gstNumber !== undefined) {
    const val = String(gstNumber).trim().toUpperCase();
    if (!val) throw new ApiError(400, "GST number is required");
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val)) {
      throw new ApiError(400, "Please enter a valid 15-character GST number");
    }
    theater.gstNumber = val;
  }
  if (licenseNumber !== undefined) {
    const val = String(licenseNumber).trim();
    if (!val) throw new ApiError(400, "Cinema license number is required");
    theater.licenseNumber = val;
  }

  await theater.save();

  return res.status(200).json(
    new ApiResponse(200, "Theatre profile updated successfully", { theater })
  );
});
