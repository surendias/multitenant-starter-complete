import { Router } from "express";
import { signup, login } from "./auth.controller";
import { validate } from "../../utils/validator";
import { LoginSchema, SignupSchema } from "./auth.schemas";

export const authRouter = Router();

authRouter.post("/signup", validate(SignupSchema), signup);
authRouter.post("/login", validate(LoginSchema), login);
