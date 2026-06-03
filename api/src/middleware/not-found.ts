import type { RequestHandler } from "express";
import { errorEnvelope } from "../http/envelope.js";

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json(errorEnvelope("NOT_FOUND", "Route not found"));
};
