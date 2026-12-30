import mongoose from "mongoose";
import Screen from "../models/screen.model.js";
import Theater from "../models/theatre.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";

const VALID_SEAT_TYPES = new Set([
  "standard",
  "premium",
  "recliner",
  "wheelchair",
  "gap",
  "disabled",
]);

const VALID_SEAT_STATUSES = new Set([
  "available",
  "locked",
  "booked",
  "disabled",
  "gap",
]);

const DEFAULT_CATEGORIES = {
  standard: { label: "Standard", basePrice: 180 },
  premium: { label: "Premium", basePrice: 280 },
  recliner: { label: "Recliner", basePrice: 450 },
  wheelchair: { label: "Wheelchair", basePrice: 180 },
};

const assertValidObjectId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${ label }.`);
  }
};

const getOwnedTheater = async (userId) => {
  const theater = await Theater.findOne({ owner: userId });
  if (!theater) {
    throw new ApiError(404, "No theater found for your account.");
  }
  return theater;
};

const getRowLabel = (index) => {
  let n = index;
  let label = "";
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
};

const resolveSeatStatus = (type, incomingStatus) => {
  if (type === "gap") return "gap";
  if (type === "disabled") return "disabled";

  if (
    incomingStatus &&
    VALID_SEAT_STATUSES.has(incomingStatus) &&
    incomingStatus !== "gap" &&
    incomingStatus !== "disabled"
  ) {
    return incomingStatus;
  }

  return "available";
};

const sanitizeAndCountSeatLayout = (rawLayout) => {
  if (!rawLayout || typeof rawLayout !== "object") {
    throw new ApiError(400, "Valid seatLayout object is required.");
  }

  const rows = Number(rawLayout.rows);
  const cols = Number(rawLayout.cols);

  if (!Number.isInteger(rows) || rows < 1 || rows > 20) {
    throw new ApiError(400, "Rows must be an integer between 1 and 20.");
  }

  if (!Number.isInteger(cols) || cols < 1 || cols > 24) {
    throw new ApiError(400, "Columns must be an integer between 1 and 24.");
  }

  if (!Array.isArray(rawLayout.grid) || rawLayout.grid.length !== rows) {
    throw new ApiError(400, "Grid rows count does not match rows value.");
  }

  const categories = {};
  for (const key of Object.keys(DEFAULT_CATEGORIES)) {
    const incoming = rawLayout.categories?.[key];
    const basePrice = Number(
      incoming?.basePrice ?? DEFAULT_CATEGORIES[key].basePrice
    );

    if (Number.isNaN(basePrice) || basePrice < 0) {
      throw new ApiError(400, `Invalid base price for ${ key }.`);
    }

    categories[key] = {
      label: String(incoming?.label || DEFAULT_CATEGORIES[key].label).trim(),
      basePrice,
    };
  }

  let totalSeats = 0;

  const grid = rawLayout.grid.map((row, rowIndex) => {
    const rowLabel = String(row?.rowLabel || getRowLabel(rowIndex))
      .trim()
      .toUpperCase();

    if (!Array.isArray(row?.seats) || row.seats.length !== cols) {
      throw new ApiError(
        400,
        `Row ${ rowLabel } must contain exactly ${ cols } seat slots.`
      );
    }

    let seatCounter = 0;

    const seats = row.seats.map((seat, colIndex) => {
      const type = String(seat?.type || "standard");

      if (!VALID_SEAT_TYPES.has(type)) {
        throw new ApiError(
          400,
          `Invalid seat type "${ type }" in row ${ rowLabel }.`
        );
      }

      const status = resolveSeatStatus(type, seat?.status);

      if (type === "gap") {
        return {
          seatCode: null,
          colIndex,
          number: null,
          type: "gap",
          status: "gap",
        };
      }

      seatCounter += 1;
      const seatCode = `${ rowLabel }${ seatCounter }`;

      if (type !== "disabled") {
        totalSeats += 1;
      }

      return {
        seatCode,
        colIndex,
        number: seatCounter,
        type,
        status,
      };
    });

    return {
      rowLabel,
      rowIndex,
      seats,
    };
  });

  return {
    seatLayout: { rows, cols, categories, grid },
    totalSeats,
  };
};

// GET /api/theater-admin/screens
export const getScreens = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const screens = await Screen.find({ theater: theater._id }).sort({
      screenNumber: 1,
    });

    return res.status(200).json(
      new ApiResponse(200, "Screens fetched successfully.", {
        theater: {
          _id: theater._id,
          theatreName: theater.theatreName,
          totalScreens: theater.totalScreens,
        },
        screens,
      })
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/theater-admin/screens/:screenId
export const getScreenById = async (req, res, next) => {
  try {
    const { screenId } = req.params;
    assertValidObjectId(screenId, "screen ID");

    const theater = await getOwnedTheater(req.user._id);
    const screen = await Screen.findOne({ _id: screenId, theater: theater._id });

    if (!screen) {
      throw new ApiError(404, "Screen not found.");
    }

    return res.status(200).json(
      new ApiResponse(200, "Screen fetched successfully.", {
        theater: {
          _id: theater._id,
          theatreName: theater.theatreName,
        },
        screen,
      })
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/theater-admin/screens
export const createScreen = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const { screenNumber, name, formats, soundSystem, status } = req.body;

    const parsedNum = Number(screenNumber);
    if (!Number.isInteger(parsedNum) || parsedNum < 1) {
      throw new ApiError(400, "Screen number must be a positive integer.");
    }

    if (!name || !String(name).trim()) {
      throw new ApiError(400, "Screen name is required.");
    }

    const existing = await Screen.findOne({
      theater: theater._id,
      screenNumber: parsedNum,
    });

    if (existing) {
      throw new ApiError(409, `Screen ${ parsedNum } already exists.`);
    }

    const screen = await Screen.create({
      theater: theater._id,
      screenNumber: parsedNum,
      name: String(name).trim(),
      formats: Array.isArray(formats) && formats.length > 0 ? formats : ["2D"],
      soundSystem: soundSystem ? String(soundSystem).trim() : "Dolby Digital",
      status: ["active", "maintenance", "inactive"].includes(status)
        ? status
        : "active",
    });

    return res
      .status(201)
      .json(new ApiResponse(201, "Screen created successfully.", screen));
  } catch (error) {
    next(error);
  }
};

// POST /api/theater-admin/screens/auto-generate
export const autoGenerateScreens = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const targetCount = Number(theater.totalScreens || 0);

    if (targetCount < 1) {
      throw new ApiError(
        400,
        "Your theater totalScreens count must be at least 1."
      );
    }

    const existingScreens = await Screen.find({ theater: theater._id }).select(
      "screenNumber"
    );
    const existingSet = new Set(existingScreens.map((s) => s.screenNumber));

    const toCreate = [];
    for (let num = 1; num <= targetCount; num += 1) {
      if (!existingSet.has(num)) {
        toCreate.push({
          theater: theater._id,
          screenNumber: num,
          name: `Screen ${ num }`,
          formats: ["2D"],
          soundSystem: "Dolby Digital",
          totalSeats: 0,
          seatLayout: null,
          status: "active",
        });
      }
    }

    if (toCreate.length === 0) {
      return res
        .status(200)
        .json(
          new ApiResponse(200, `All ${ targetCount } screens already exist.`, {
            createdCount: 0,
          })
        );
    }

    const created = await Screen.insertMany(toCreate);

    return res.status(201).json(
      new ApiResponse(
        201,
        `${ created.length } screen(s) generated successfully.`,
        {
          createdCount: created.length,
          screens: created,
        }
      )
    );
  } catch (error) {
    next(error);
  }
};

// PUT /api/theater-admin/screens/:screenId
export const updateScreen = async (req, res, next) => {
  try {
    const { screenId } = req.params;
    assertValidObjectId(screenId, "screen ID");

    const theater = await getOwnedTheater(req.user._id);
    const { screenNumber, name, formats, soundSystem, status } = req.body;

    const screen = await Screen.findOne({ _id: screenId, theater: theater._id });

    if (!screen) {
      throw new ApiError(404, "Screen not found.");
    }

    if (screenNumber !== undefined) {
      const parsedNum = Number(screenNumber);
      if (!Number.isInteger(parsedNum) || parsedNum < 1) {
        throw new ApiError(400, "Screen number must be a positive integer.");
      }

      if (parsedNum !== screen.screenNumber) {
        const dup = await Screen.findOne({
          theater: theater._id,
          screenNumber: parsedNum,
          _id: { $ne: screen._id },
        });
        if (dup) {
          throw new ApiError(409, `Screen ${ parsedNum } already exists.`);
        }
        screen.screenNumber = parsedNum;
      }
    }

    if (name !== undefined && String(name).trim()) {
      screen.name = String(name).trim();
    }

    if (Array.isArray(formats) && formats.length > 0) {
      screen.formats = formats;
    }

    if (soundSystem !== undefined) {
      screen.soundSystem = String(soundSystem).trim();
    }

    if (status && ["active", "maintenance", "inactive"].includes(status)) {
      screen.status = status;
    }

    await screen.save();

    return res
      .status(200)
      .json(new ApiResponse(200, "Screen updated successfully.", screen));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/theater-admin/screens/:screenId
export const deleteScreen = async (req, res, next) => {
  try {
    const { screenId } = req.params;
    assertValidObjectId(screenId, "screen ID");

    const theater = await getOwnedTheater(req.user._id);
    const deleted = await Screen.findOneAndDelete({
      _id: screenId,
      theater: theater._id,
    });

    if (!deleted) {
      throw new ApiError(404, "Screen not found.");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Screen deleted successfully.", deleted));
  } catch (error) {
    next(error);
  }
};

// PUT /api/theater-admin/screens/:screenId/seat-layout
export const saveScreenSeatLayout = async (req, res, next) => {
  try {
    const { screenId } = req.params;
    assertValidObjectId(screenId, "screen ID");

    const theater = await getOwnedTheater(req.user._id);
    const screen = await Screen.findOne({ _id: screenId, theater: theater._id });

    if (!screen) {
      throw new ApiError(404, "Screen not found.");
    }

    const { seatLayout, totalSeats } = sanitizeAndCountSeatLayout(
      req.body.seatLayout
    );

    screen.seatLayout = seatLayout;
    screen.totalSeats = totalSeats;
    screen.markModified("seatLayout");
    await screen.save();

    return res.status(200).json(
      new ApiResponse(200, "Seat layout saved successfully.", {
        _id: screen._id,
        totalSeats: screen.totalSeats,
        seatLayout: screen.seatLayout,
      })
    );
  } catch (error) {
    next(error);
  }
};
