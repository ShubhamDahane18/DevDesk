import { afterAll, afterEach, beforeAll, describe, expect, test } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";
import Issue from "../src/models/Issue.js";

let mongo;

function authorizedRequest(method, path) {
  return request(app)[method](path)
    .set("Authorization", `Bearer ${process.env.ACCESS_PASSWORD}`);
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  await Issue.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("issue API", () => {
  test("creates an issue with default fields and returns its details", async () => {
    const created = await authorizedRequest("post", "/api/issues")
      .send({ title: "Login fails", description: "Login returns an error" })
      .expect(201);

    expect(created.body.issue).toMatchObject({
      title: "Login fails",
      status: "Open",
      priority: "Medium",
      category: "Other",
    });

    const detail = await authorizedRequest("get", `/api/issues/${created.body.issue._id}`)
      .expect(200);
    expect(detail.body.issue.title).toBe("Login fails");
  });

  test("validates writes and rejects invalid filters", async () => {
    await authorizedRequest("post", "/api/issues")
      .send({ title: "", description: "Missing title", status: "Done" })
      .expect(400);

    await authorizedRequest("post", "/api/issues")
      .send({ title: "Missing description" })
      .expect(400);

    await authorizedRequest("post", "/api/issues")
      .send({
        title: "Invalid priority",
        description: "Invalid enum",
        priority: "Urgent",
      })
      .expect(400);

    await authorizedRequest("post", "/api/issues")
      .send({
        title: "Mass assignment",
        description: "Extra properties are rejected",
        _id: new mongoose.Types.ObjectId().toString(),
      })
      .expect(400);

    await authorizedRequest("get", "/api/issues?priority=Urgent").expect(400);
    await authorizedRequest("get", "/api/issues?page=0").expect(400);
    await authorizedRequest("get", "/api/issues?limit=101").expect(400);
    await authorizedRequest("patch", `/api/issues/${new mongoose.Types.ObjectId()}`)
      .send({})
      .expect(400);
  });

  test("lists issues with page metadata and applies title search and filters", async () => {
    await Issue.create(
      Array.from({ length: 12 }, (_, index) => ({
        title: index === 11 ? "Login flow broken" : `Issue ${index + 1}`,
        description: `Description ${index + 1}`,
        status: index === 11 ? "In Progress" : "Open",
        priority: index === 11 ? "High" : "Low",
        category: index === 11 ? "Frontend" : "Backend",
      })),
    );

    const firstPage = await authorizedRequest("get", "/api/issues").expect(200);
    expect(firstPage.body.issues).toHaveLength(10);
    expect(firstPage.body.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 12,
      totalPages: 2,
    });

    const secondPage = await authorizedRequest("get", "/api/issues?page=2&limit=5")
      .expect(200);
    expect(secondPage.body.issues).toHaveLength(5);
    expect(secondPage.body.pagination).toMatchObject({
      page: 2,
      limit: 5,
      total: 12,
      totalPages: 3,
    });

    const lastPage = await authorizedRequest("get", "/api/issues?page=3&limit=5")
      .expect(200);
    expect(lastPage.body.issues).toHaveLength(2);

    const filtered = await authorizedRequest(
      "get",
      "/api/issues?search=LOGIN&status=In%20Progress&priority=High&category=Frontend",
    )
      .expect(200);
    expect(filtered.body.issues).toHaveLength(1);
    expect(filtered.body.issues[0].title).toBe("Login flow broken");
    expect(filtered.body.pagination.total).toBe(1);

    const noMatches = await authorizedRequest("get", "/api/issues?search=no-match")
      .expect(200);
    expect(noMatches.body.issues).toEqual([]);
    expect(noMatches.body.pagination).toMatchObject({ total: 0, totalPages: 0 });
  });

  test("returns empty dashboard totals when the database has no issues", async () => {
    const stats = await authorizedRequest("get", "/api/dashboard/stats").expect(200);
    expect(stats.body).toEqual({
      total: 0,
      byStatus: {},
      byPriority: {},
      byCategory: {},
      recentIssues: [],
    });
  });

  test("searches titles, applies filters, and aggregates dashboard counts", async () => {
    await Issue.create([
      {
        title: "Login flow broken",
        description: "Fails on submit",
        status: "In Progress",
        priority: "High",
        category: "Frontend",
      },
      {
        title: "Slow query",
        description: "Database query is slow",
        status: "Open",
        priority: "Critical",
        category: "Database",
      },
    ]);

    const filtered = await authorizedRequest(
      "get",
      "/api/issues?search=LOGIN&status=In%20Progress&category=Frontend",
    )
      .expect(200);
    expect(filtered.body.issues).toHaveLength(1);
    expect(filtered.body.issues[0].title).toBe("Login flow broken");

    const stats = await authorizedRequest("get", "/api/dashboard/stats").expect(200);
    expect(stats.body).toMatchObject({
      total: 2,
      byStatus: { "In Progress": 1, Open: 1 },
      byPriority: { High: 1, Critical: 1 },
      byCategory: { Frontend: 1, Database: 1 },
    });
    expect(stats.body.recentIssues).toHaveLength(2);
    expect(stats.body.recentIssues[0].title).toBe("Slow query");
  });

  test("orders dashboard recent issues by creation time, not update time", async () => {
    const olderIssue = await Issue.create({
      title: "Created first",
      description: "Older issue",
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    const newerIssue = await Issue.create({
      title: "Created second",
      description: "Newer issue",
    });

    await Issue.updateOne(
      { _id: olderIssue._id },
      {
        $set: {
          status: "In Progress",
          updatedAt: new Date(Date.now() + 1000),
        },
      },
      { timestamps: false },
    );

    const stats = await authorizedRequest("get", "/api/dashboard/stats").expect(200);
    expect(stats.body.recentIssues[0]._id).toBe(newerIssue.id);
    expect(stats.body.recentIssues[1]._id).toBe(olderIssue.id);
  });

  test("supports full updates and status-only updates", async () => {
    const issue = await Issue.create({
      title: "Button broken",
      description: "Does not submit",
    });

    await authorizedRequest("put", `/api/issues/${issue.id}`)
      .send({
        title: "Button fixed",
        description: "Submits successfully",
        status: "In Progress",
        priority: "High",
        category: "Frontend",
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body.issue).toMatchObject({
          title: "Button fixed",
          description: "Submits successfully",
          status: "In Progress",
          priority: "High",
          category: "Frontend",
        });
      });

    await authorizedRequest("patch", `/api/issues/${issue.id}/status`)
      .send({ status: "Resolved" })
      .expect(200)
      .expect(({ body }) => expect(body.issue.status).toBe("Resolved"));

    await authorizedRequest("patch", `/api/issues/${issue.id}`)
      .send({ priority: "Critical" })
      .expect(200)
      .expect(({ body }) => {
        expect(body.issue.priority).toBe("Critical");
        expect(body.issue.status).toBe("Resolved");
      });
  });

  test("rejects invalid and nonexistent IDs and deletes existing issues", async () => {
    await authorizedRequest("get", "/api/issues/not-an-object-id").expect(400);
    await authorizedRequest("put", "/api/issues/not-an-object-id").send({}).expect(400);
    await authorizedRequest("patch", "/api/issues/not-an-object-id/status")
      .send({ status: "Open" })
      .expect(400);
    await authorizedRequest("delete", "/api/issues/not-an-object-id").expect(400);

    const missingId = new mongoose.Types.ObjectId().toString();
    await authorizedRequest("get", `/api/issues/${missingId}`).expect(404);
    await authorizedRequest("put", `/api/issues/${missingId}`).send({
      title: "Missing",
      description: "Missing",
      status: "Open",
      priority: "Low",
      category: "Other",
    }).expect(404);
    await authorizedRequest("patch", `/api/issues/${missingId}/status`)
      .send({ status: "Open" })
      .expect(404);
    await authorizedRequest("delete", `/api/issues/${missingId}`).expect(404);

    const issue = await Issue.create({
      title: "Delete me",
      description: "Remove this issue",
    });

    await authorizedRequest("delete", `/api/issues/${issue.id}`).expect(204);
    await authorizedRequest("get", `/api/issues/${issue.id}`).expect(404);
  });
});
