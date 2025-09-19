import { Router } from "express";
import { me, listOrgUsers } from "./user.controller";
import { requireAuth, requireOrg } from "../../middleware/auth";

export const userRouter = Router();

userRouter.get("/me", requireAuth, me);
userRouter.get("/org", requireAuth, requireOrg, listOrgUsers);
