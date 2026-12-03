import { Router } from "express";
import * as controller from "../controllers/reminders.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import {
  createReminderSchema,
  idParamSchema,
  listQuerySchema,
  updateReminderSchema,
} from "../schemas/reminder.schema.js";

export const remindersRouter = Router();

remindersRouter.use(requireAuth);

remindersRouter.get("/", validate(listQuerySchema, "query"), controller.list);
remindersRouter.post("/", validate(createReminderSchema), controller.create);
remindersRouter.get("/:id", validate(idParamSchema, "params"), controller.get);
// PUT and PATCH share the same handler: both accept a partial update.
for (const method of ["put", "patch"] as const) {
  remindersRouter[method](
    "/:id",
    validate(idParamSchema, "params"),
    validate(updateReminderSchema),
    controller.update,
  );
}
remindersRouter.delete("/:id", validate(idParamSchema, "params"), controller.remove);
