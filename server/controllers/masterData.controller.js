import mongoose from "mongoose";
import { Genre, Language, MovieFormat } from "../models/masterData.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";
import AsyncHandler from "../utils/AsyncHandler.js";

const escapeRegex = (val) =>
  String(val).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const assertObjectId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${ label }.`);
  }
};

function createMasterHandlers({ Model, label, hasCode = false }) {
  const list = AsyncHandler(async (req, res) => {
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "all").trim().toLowerCase();

    const filter = {};
    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    if (search) {
      const escaped = escapeRegex(search);
      filter.$or = [{ name: { $regex: escaped, $options: "i" } }];
      if (hasCode) {
        filter.$or.push({ code: { $regex: escaped, $options: "i" } });
      } else {
        filter.$or.push({ description: { $regex: escaped, $options: "i" } });
      }
    }

    const items = await Model.find(filter).sort({ name: 1 }).lean();

    return res
      .status(200)
      .json(new ApiResponse(200, `${ label } list fetched successfully.`, { items }));
  });

  const create = AsyncHandler(async (req, res) => {
    const name = String(req.body?.name || "").trim();
    if (!name) throw new ApiError(400, `${ label } name is required.`);

    const dupName = await Model.findOne({
      name: { $regex: `^${ escapeRegex(name) }$`, $options: "i" },
    });
    if (dupName) {
      throw new ApiError(409, `${ label } "${ name }" already exists.`);
    }

    const doc = {
      name,
      isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
    };

    if (hasCode) {
      const code = String(req.body?.code || "").trim().toLowerCase();
      if (!code) throw new ApiError(400, "ISO code is required.");
      const dupCode = await Model.findOne({
        code: { $regex: `^${ escapeRegex(code) }$`, $options: "i" },
      });
      if (dupCode) {
        throw new ApiError(409, `ISO code "${ code }" already exists.`);
      }
      doc.code = code;
    } else {
      doc.description = String(req.body?.description || "").trim();
    }

    const item = await Model.create(doc);

    return res
      .status(201)
      .json(new ApiResponse(201, `${ label } created successfully.`, { item }));
  });

  const update = AsyncHandler(async (req, res) => {
    const { id } = req.params;
    assertObjectId(id, `${ label.toLowerCase() } ID`);

    const item = await Model.findById(id);
    if (!item) throw new ApiError(404, `${ label } not found.`);

    if (req.body?.name !== undefined) {
      const name = String(req.body.name || "").trim();
      if (!name) throw new ApiError(400, `${ label } name is required.`);

      const dupName = await Model.findOne({
        _id: { $ne: id },
        name: { $regex: `^${ escapeRegex(name) }$`, $options: "i" },
      });
      if (dupName) {
        throw new ApiError(409, `${ label } "${ name }" already exists.`);
      }
      item.name = name;
    }

    if (hasCode && req.body?.code !== undefined) {
      const code = String(req.body.code || "").trim().toLowerCase();
      if (!code) throw new ApiError(400, "ISO code is required.");

      const dupCode = await Model.findOne({
        _id: { $ne: id },
        code: { $regex: `^${ escapeRegex(code) }$`, $options: "i" },
      });
      if (dupCode) {
        throw new ApiError(409, `ISO code "${ code }" already exists.`);
      }
      item.code = code;
    }

    if (!hasCode && req.body?.description !== undefined) {
      item.description = String(req.body.description || "").trim();
    }

    if (req.body?.isActive !== undefined) {
      item.isActive = Boolean(req.body.isActive);
    }

    await item.save();

    return res
      .status(200)
      .json(new ApiResponse(200, `${ label } updated successfully.`, { item }));
  });

  const remove = AsyncHandler(async (req, res) => {
    const { id } = req.params;
    assertObjectId(id, `${ label.toLowerCase() } ID`);

    const deleted = await Model.findByIdAndDelete(id);
    if (!deleted) throw new ApiError(404, `${ label } not found.`);

    return res
      .status(200)
      .json(new ApiResponse(200, `${ label } deleted successfully.`, deleted));
  });

  return { list, create, update, remove };
}

export const languageHandlers = createMasterHandlers({
  Model: Language,
  label: "Language",
  hasCode: true,
});

export const genreHandlers = createMasterHandlers({
  Model: Genre,
  label: "Genre",
  hasCode: false,
});

export const formatHandlers = createMasterHandlers({
  Model: MovieFormat,
  label: "Format",
  hasCode: false,
});
