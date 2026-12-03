import { asyncHandler } from "../lib/asyncHandler.js";
import * as reminders from "../services/reminders.service.js";

// requireAuth guarantees req.userId is set; validate() has already parsed body/query/params.
export const list = asyncHandler(async (req, res) => {
  res.json(await reminders.listReminders(req.userId!, req.query as never));
});

export const get = asyncHandler(async (req, res) => {
  res.json(await reminders.getReminder(req.userId!, req.params.id));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await reminders.createReminder(req.userId!, req.body));
});

export const update = asyncHandler(async (req, res) => {
  res.json(await reminders.updateReminder(req.userId!, req.params.id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  await reminders.deleteReminder(req.userId!, req.params.id);
  res.status(204).send();
});
