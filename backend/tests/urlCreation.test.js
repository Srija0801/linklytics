
const request = require("supertest");
const app = require("../app");
const URL = require("../models/URL");
const { createTestUser } = require("./helpers/authHelper");

describe("URL Creation API", () => {
  let token;

  beforeEach(async () => {
    const user = await createTestUser();
    token = user.token;
  });

  test("should create a short URL", async () => {
    const response = await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.google.com",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.shortCode).toBeDefined();
    expect(response.body.data.originalUrl).toBe(
      "https://www.google.com"
    );
    expect(response.body.data.shortUrl).toContain(
      response.body.data.shortCode
    );
  });

  test("should reject invalid URLs", async () => {
    const response = await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "not-a-valid-url",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should create a custom alias", async () => {
    const response = await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "MyYouTube",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.shortCode).toBe("myyoutube");
    expect(response.body.data.customAlias).toBe("myyoutube");
  });

  test("should reject duplicate custom aliases", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.google.com",
        customAlias: "duplicate-test",
      });

    const response = await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "duplicate-test",
      });

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });

  test("should retry when a generated short code collides", async () => {
    const originalCreate = URL.create;
    let attempts = 0;

    URL.create = async function (...args) {
      attempts += 1;

      if (attempts === 1) {
        const error = new Error("Duplicate key");
        error.code = 11000;
        throw error;
      }

      return originalCreate.apply(this, args);
    };

    try {
      const response = await request(app)
        .post("/api/urls")
        .set("Authorization", `Bearer ${token}`)
        .send({
          originalUrl: "https://www.google.com",
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(attempts).toBe(2);
    } finally {
      URL.create = originalCreate;
    }
  });

  test("should fail after all generated code attempts collide", async () => {
    const originalCreate = URL.create;
    let attempts = 0;

    URL.create = async function () {
      attempts += 1;

      const error = new Error("Duplicate key");
      error.code = 11000;
      throw error;
    };

    try {
      const response = await request(app)
        .post("/api/urls")
        .set("Authorization", `Bearer ${token}`)
        .send({
          originalUrl: "https://www.google.com",
        });

      expect(response.statusCode).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Internal server error");
      expect(attempts).toBe(5);
    } finally {
      URL.create = originalCreate;
    }
  });
});
