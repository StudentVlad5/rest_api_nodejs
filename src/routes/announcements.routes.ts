import { Router } from "express";
import * as annCtrl from "../controllers/announcements.controller.ts";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.ts";
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
  announcementIdSchema,
  getAnnouncementsSchema,
} from "../validatorSchemas/announcements.validator.ts";
import { authenticate } from "../middleware/authenticate.ts";

const router = Router();

router.get("/", validateQuery(getAnnouncementsSchema), annCtrl.getAll);
router.get("/:id", validateParams(announcementIdSchema), annCtrl.getOne);
router.post(
  "/",
  authenticate,
  validateBody(createAnnouncementSchema),
  annCtrl.create,
);
router.patch(
  "/:id",
  authenticate,
  validateParams(announcementIdSchema),
  validateBody(updateAnnouncementSchema),
  annCtrl.update,
);
router.delete(
  "/:id",
  authenticate,
  validateParams(announcementIdSchema),
  annCtrl.remove,
);

export default router;
