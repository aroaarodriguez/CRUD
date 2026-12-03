import { Router } from "express";
import { register } from "../controllers/users.controller.js";
import { validate } from "../middleware/validate.js";
import { registerSchema } from "../schemas/user.schema.js";

export const usersRouter = Router();

usersRouter.post("/register", validate(registerSchema), register);
