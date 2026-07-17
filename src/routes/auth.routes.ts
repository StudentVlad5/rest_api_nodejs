import { Router } from "express";
import * as authCtrl from "../controllers/auth.controller.ts";
import { validateBody } from "../middleware/validate.ts";
import { registry } from "../openapi.ts";

import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "../validators/auth.validator.ts";
import { authenticate } from "../validators/authenticate.ts";

const router = Router();

router.post("/register", validateBody(registerSchema), authCtrl.register);
router.post("/login", validateBody(loginSchema), authCtrl.login);
router.post("/refresh", validateBody(refreshSchema), authCtrl.refresh);
router.post("/logout", authenticate, authCtrl.logout);
router.get("/me", authenticate, authCtrl.me);

export default router;
