import { Router } from "express";
import { authorize, protect } from "../../middleware/auth.middleware.js";
import {
  formatHandlers,
  genreHandlers,
  languageHandlers,
} from "../../controllers/masterData.controller.js";

const masterDataRouter = Router();

// Public GETs (reusable in Movie forms & filters)
masterDataRouter.get("/languages", languageHandlers.list);
masterDataRouter.get("/genres", genreHandlers.list);
masterDataRouter.get("/formats", formatHandlers.list);

// Site Admin only mutations
masterDataRouter.use(protect, authorize("SITE_ADMIN"));

masterDataRouter.post("/languages", languageHandlers.create);
masterDataRouter.put("/languages/:id", languageHandlers.update);
masterDataRouter.delete("/languages/:id", languageHandlers.remove);

masterDataRouter.post("/genres", genreHandlers.create);
masterDataRouter.put("/genres/:id", genreHandlers.update);
masterDataRouter.delete("/genres/:id", genreHandlers.remove);

masterDataRouter.post("/formats", formatHandlers.create);
masterDataRouter.put("/formats/:id", formatHandlers.update);
masterDataRouter.delete("/formats/:id", formatHandlers.remove);

export default masterDataRouter;
