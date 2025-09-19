import { Router } from "express";
import { createOrg, listOrgs } from "./org.controller";
import { requireAuth, requireSuperAdmin } from "../../middleware/auth";

export const orgRouter = Router();

orgRouter.use(requireAuth, requireSuperAdmin);
orgRouter.get("/", listOrgs);
orgRouter.post("/", createOrg);
