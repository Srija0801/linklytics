
const request = require("supertest");
const app = require("../app");
const URL = require("../models/URL");
const Click = require("../models/Click");
const { createTestUser } = require("./helpers/authHelper");

describe("URL Management API", () => {
  let token;
  let secondUserToken;

  beforeEach(async () => {
    const user1 = await createTestUser({
      name: "Test User One",
      email: "userone@example.com",
    });

    const user2 = await createTestUser({
      name: "Test User Two",
      email: "usertwo@example.com",
    });

    token = user1.token;
    secondUserToken = user2.token;
  });

  test("should return only URLs belonging to logged-in user", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.google.com",
      });

    const response = await request(app)
      .get("/api/urls")
      .set("Authorization", `Bearer ${secondUserToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(0);
    expect(response.body.data).toHaveLength(0);
  });

  test("should return correct click counts", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.google.com",
        customAlias: "count-test",
      });

    const url = await URL.findOne({
      shortCode: "count-test",
    });

    await Click.create([
      { url: url._id, referrer: "Direct", deviceType: "Unknown" },
      { url: url._id, referrer: "Direct", deviceType: "Unknown" },
      { url: url._id, referrer: "Direct", deviceType: "Unknown" },
    ]);

    const response = await request(app)
      .get("/api/urls")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const listedUrl = response.body.data.find(
      (item) => item.shortCode === "count-test"
    );

    expect(listedUrl).toBeDefined();
    expect(listedUrl.clickCount).toBe(3);
  });

  test("should return zero clicks for a URL without clicks", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.google.com",
        customAlias: "zero-count",
      });

    const response = await request(app)
      .get("/api/urls")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);

    const listedUrl = response.body.data.find(
      (item) => item.shortCode === "zero-count"
    );

    expect(listedUrl).toBeDefined();
    expect(listedUrl.clickCount).toBe(0);
  });

  test("should delete URL and associated clicks", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "delete-success",
      });

    const url = await URL.findOne({
      shortCode: "delete-success",
    });

    await Click.create({
      url: url._id,
      referrer: "Direct",
      deviceType: "Unknown",
      browser: "Unknown",
      os: "Unknown",
    });

    const response = await request(app)
      .delete("/api/urls/delete-success")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(
      await URL.findOne({ shortCode: "delete-success" })
    ).toBeNull();

    expect(
      await Click.countDocuments({ url: url._id })
    ).toBe(0);
  });

  test("should not delete another user's URL", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "other-user-url",
      });

    const response = await request(app)
      .delete("/api/urls/other-user-url")
      .set("Authorization", `Bearer ${secondUserToken}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);

    expect(
      await URL.findOne({ shortCode: "other-user-url" })
    ).not.toBeNull();
  });

  test("should return 404 for nonexistent URL", async () => {
    const response = await request(app)
      .delete("/api/urls/does-not-exist")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("should rollback click deletion if URL deletion fails", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "rollback-test",
      });

    const url = await URL.findOne({
      shortCode: "rollback-test",
    });

    await Click.create({
      url: url._id,
      referrer: "Direct",
      deviceType: "Unknown",
      browser: "Unknown",
      os: "Unknown",
    });

    const deleteSpy = jest
      .spyOn(URL, "deleteOne")
      .mockRejectedValueOnce(
        new Error("Simulated URL deletion failure")
      );

    try {
      const response = await request(app)
        .delete("/api/urls/rollback-test")
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(500);

      expect(
        await URL.findOne({ shortCode: "rollback-test" })
      ).not.toBeNull();

      expect(
        await Click.countDocuments({ url: url._id })
      ).toBe(1);
    } finally {
      deleteSpy.mockRestore();
    }
  });
});
