import { asyncHandler } from "../lib/asyncHandler.js";
import { createUser } from "../services/users.service.js";

export const register = asyncHandler(async (req, res) => {
  const user = await createUser(req.body);
  res.status(201).json(user);
});
