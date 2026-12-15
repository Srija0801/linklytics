
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

const User = require("../models/User");
const URL = require("../models/URL");
const Click = require("../models/Click");

describe("URL Analytics API", () => {
  let token;
  let secondUserToken;
  let shortCode;

  beforeEach(async () => {
    const user1 = await User.create({
      name: "Analytics User",
      email: "analytics@example.com",
      password: "hashedpassword123",
    });

    const user2 = await User.create({
      name: "Other User",
      email: "otheranalytics@example.com",
      password: "hashedpassword456",
    });

    token = jwt.sign(
      { userId: user1._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d", algorithm: "HS256" }
    );

    secondUserToken = jwt.sign(
      { userId: user2._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d", algorithm: "HS256" }
    );

    const url = await URL.create({
      user: user1._id,
      originalUrl: "https://www.google.com",
      shortCode: "analytics-test",
    });

    shortCode = url.shortCode;

    await Click.create([
      {
        url: url._id,
        clickedAt: new Date("2026-12-13T10:00:00.000Z"),
        deviceType: "Mobile",
        browser: "Chrome",
        os: "Android",
        referrer: "https://google.com",
      },
      {
        url: url._id,
        clickedAt: new Date("2026-12-13T14:00:00.000Z"),
        deviceType: "Desktop",
        browser: "Firefox",
        os: "Windows",
        referrer: "Direct",
      },
      {
        url: url._id,
        clickedAt: new Date("2026-12-14T10:00:00.000Z"),
        deviceType: "Tablet",
        browser: "Safari",
        os: "iOS",
        referrer: "https://example.com",
      },
    ]);
  });

  test("GET /api/urls/:shortCode/analytics - should return total clicks", async () => {
    const response = await request(app)
      .get(`/api/urls/${shortCode}/analytics`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.shortCode).toBe(shortCode);
    expect(response.body.data.originalUrl).toBe(
      "https://www.google.com"
    );
    expect(response.body.data.totalClicks).toBe(3);
  });

  test("GET /api/urls/:shortCode/analytics - should return grouped analytics", async () => {
    const response = await request(app)
      .get(`/api/urls/${shortCode}/analytics`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);

    const data = response.body.data;

    const deviceCounts = Object.fromEntries(
      data.deviceStats.map((item) => [item._id, item.count])
    );

    const browserCounts = Object.fromEntries(
      data.browserStats.map((item) => [item._id, item.count])
    );

    const osCounts = Object.fromEntries(
      data.osStats.map((item) => [item._id, item.count])
    );

    const referrerCounts = Object.fromEntries(
      data.referrerStats.map((item) => [item._id, item.count])
    );

    const dailyCounts = Object.fromEntries(
      data.clicksOverTime.map((item) => [item._id, item.clicks])
    );

    expect(deviceCounts).toEqual({
      Mobile: 1,
      Desktop: 1,
      Tablet: 1,
    });

    expect(browserCounts).toEqual({
      Chrome: 1,
      Firefox: 1,
      Safari: 1,
    });

    expect(osCounts).toEqual({
      Android: 1,
      Windows: 1,
      iOS: 1,
    });

    expect(referrerCounts).toEqual({
      "https://google.com": 1,
      Direct: 1,
      "https://example.com": 1,
    });

    expect(dailyCounts).toEqual({
      "2026-12-13": 2,
      "2026-12-14": 1,
    });
  });

  test("GET /api/urls/:shortCode/analytics - should deny access to another user", async () => {
    const response = await request(app)
      .get(`/api/urls/${shortCode}/analytics`)
      .set("Authorization", `Bearer ${secondUserToken}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
