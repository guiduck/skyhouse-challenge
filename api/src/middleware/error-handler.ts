import type { ErrorRequestHandler } from "express";
import { errorEnvelope } from "../http/envelope.js";

export const errorHandler: ErrorRequestHandler = (_err, _req, res, _next) => {
  res.status(500).json(errorEnvelope("INTERNAL_SERVER_ERROR", "Unexpected server error"));
};
