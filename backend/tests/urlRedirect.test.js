
const request = require("supertest");
const app = require("../app");
const URL = require("../models/URL");
const Click = require("../models/Click");
const { createTestUser } = require("./helpers/authHelper");

describe("URL Redirect API", () => {
  let token;

  beforeEach(async () => {
    const { token: userToken } = await createTestUser();
    token = userToken;
  });

  test("should redirect to original URL", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "redirect-test",
      });

    const response = await request(app).get("/redirect-test");

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(
      "https://www.youtube.com"
    );
  });

  test("should save click analytics", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "click-test",
      });

    const response = await request(app)
      .get("/click-test")
      .set(
        "User-Agent",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
      )
      .set("Referer", "https://www.google.com/");

    expect(response.statusCode).toBe(302);

    const savedClick = await Click.findOne();

    expect(savedClick).not.toBeNull();
    expect(savedClick.referrer).toBe("https://www.google.com");
    expect(savedClick.deviceType).toBe("Mobile");

    const savedUrl = await URL.findOne({
      shortCode: "click-test",
    });

    expect(savedUrl.clickCount).toBe(1);
  });

  test("should redirect even if click recording fails", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "click-failure",
      });

    const clickSpy = jest
      .spyOn(Click, "create")
      .mockRejectedValueOnce(new Error("Click database error"));

    try {
      const response = await request(app).get("/click-failure");

      expect(response.statusCode).toBe(302);
      expect(response.headers.location).toBe(
        "https://www.youtube.com"
      );
    } finally {
      clickSpy.mockRestore();
    }
  });

  test("should redirect even if click counter update fails", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "counter-failure",
      });

    const updateSpy = jest
      .spyOn(URL, "updateOne")
      .mockRejectedValueOnce(new Error("Counter update error"));

    try {
      const response = await request(app).get("/counter-failure");

      expect(response.statusCode).toBe(302);
      expect(response.headers.location).toBe(
        "https://www.youtube.com"
      );
    } finally {
      updateSpy.mockRestore();
    }
  });

  test("should classify desktop-like user agents as Unknown", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "desktop-test",
      });

    const response = await request(app)
      .get("/desktop-test")
      .set(
        "User-Agent",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
      );

    expect(response.statusCode).toBe(302);

    const savedClick = await Click.findOne();

    expect(savedClick).not.toBeNull();
    expect(savedClick.deviceType).toBe("Unknown");
  });

  test("should classify unrecognized user agents as Unknown", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "unknown-device",
      });

    const response = await request(app)
      .get("/unknown-device")
      .set("User-Agent", "SomeRandomUserAgent/1.0");

    expect(response.statusCode).toBe(302);

    const savedClick = await Click.findOne();

    expect(savedClick).not.toBeNull();
    expect(savedClick.deviceType).toBe("Unknown");
  });

  test("should reject expired URLs", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "expired-test",
      });

    await URL.updateOne(
      { shortCode: "expired-test" },
      { $set: { expiresAt: new Date(Date.now() - 60000) } }
    );

    const response = await request(app).get("/expired-test");

    expect(response.statusCode).toBe(410);
    expect(response.body.message).toBe(
      "This short URL has expired"
    );
  });

  test("should reject inactive URLs", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "inactive-test",
      });

    await URL.updateOne(
      { shortCode: "inactive-test" },
      { $set: { isActive: false } }
    );

    const response = await request(app).get("/inactive-test");

    expect(response.statusCode).toBe(410);
    expect(response.body.message).toBe(
      "This short URL is no longer active"
    );
  });
});
