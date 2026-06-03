import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";

describe("API shell", () => {
  const app = createApp();

  it("returns a health success envelope", async () => {
    const response = await request(app).get("/api/health").expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        service: "skyhouse-challenge-api",
        status: "ok"
      }
    });
  });

  it("returns a safe JSON error for unknown routes", async () => {
    const response = await request(app).get("/api/missing").expect(404);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route not found"
      }
    });
  });
});
