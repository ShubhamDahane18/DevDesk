import { afterAll, beforeAll, describe, expect, jest, test } from "@jest/globals";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";
import { env, environmentFilePaths, environmentSchema } from "../src/config/env.js";
import { errorHandler } from "../src/middleware/errors.js";

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("server foundation", () => {
  test("validates server environment and MongoDB connection strings", () => {
    expect(
      environmentSchema.safeParse({
        NODE_ENV: "test",
        PORT: "5000",
        CLIENT_ORIGIN: "http://localhost:5173",
        MONGODB_URI: "mongodb+srv://cluster.example/devdesk",
        ACCESS_PASSWORD: "test-access-password-that-is-long-enough",
      }).success,
    ).toBe(true);

    expect(
      environmentSchema.safeParse({
        NODE_ENV: "production",
        PORT: "70000",
        CLIENT_ORIGIN: "not-a-url",
        MONGODB_URI: "not-a-mongodb-uri",
      }).success,
    ).toBe(false);
  });

  test("loads server-specific environment before root compatibility values", () => {
    expect(path.basename(environmentFilePaths.server)).toBe(".env");
    expect(path.dirname(environmentFilePaths.server)).toBe(
      path.join(path.dirname(environmentFilePaths.root), "server"),
    );
    expect(path.basename(environmentFilePaths.root)).toBe(".env");
  });

  test("reports health only when MongoDB is connected", async () => {
    const response = await request(app).get("/api/health").expect(200);
    expect(response.body).toEqual({ status: "ok", database: "connected" });
    expect(response.headers["ratelimit-limit"]).toBeUndefined();
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  test("requires the shared access password for issue and dashboard APIs", async () => {
    await request(app).get("/api/issues").expect(401);
    await request(app).get("/api/dashboard/stats").expect(401);
    await request(app)
      .post("/api/auth/verify")
      .set("Authorization", "Bearer invalid-access-password")
      .expect(401);

    const verified = await request(app)
      .post("/api/auth/verify")
      .set("Authorization", `Bearer ${env.ACCESS_PASSWORD}`)
      .expect(200);
    expect(verified.body).toEqual({ authenticated: true });

    await request(app)
      .get("/api/issues")
      .set("Authorization", `Bearer ${env.ACCESS_PASSWORD}`)
      .expect(200);
  });

  test("sets CORS for the configured client origin", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", env.CLIENT_ORIGIN)
      .expect(200);
    expect(response.headers["access-control-allow-origin"]).toBe(env.CLIENT_ORIGIN);
  });

  test("reports service unavailable when MongoDB is disconnected", async () => {
    await mongoose.disconnect();
    const response = await request(app).get("/api/health").expect(503);
    expect(response.body).toEqual({
      status: "unavailable",
      database: "disconnected",
    });
    await mongoose.connect(mongo.getUri());
  });

  test("returns centralized 404 responses and rate-limit headers for API routes", async () => {
    const missing = await request(app).get("/api/not-a-route").expect(404);
    expect(missing.body).toEqual({ error: "Resource not found" });

    const issues = await request(app)
      .get("/api/issues")
      .set("Authorization", `Bearer ${env.ACCESS_PASSWORD}`)
      .expect(200);
    expect(issues.headers.ratelimit).toContain("limit=100");
  });

  test("returns HTTP 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/issues")
      .set("Content-Type", "application/json")
      .send('{"title":')
      .expect(400);

    expect(response.body).toEqual({ error: "Invalid JSON request body" });
  });

  test("does not expose stack traces from server errors", async () => {
    const testApp = express();
    const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
    testApp.get("/failure", () => {
      throw new Error("private internal details");
    });
    testApp.use(errorHandler);

    const response = await request(testApp).get("/failure").expect(500);
    errorLog.mockRestore();
    expect(response.body).toEqual({ error: "Internal server error" });
    expect(JSON.stringify(response.body)).not.toContain("private internal details");
  });
});
