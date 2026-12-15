
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

const User = require("../models/User");
const URL = require("../models/URL");
const Click = require("../models/Click");


describe("URL API", () => {
  let token;
  let secondUserToken;

  beforeEach(async () => {
    const user1 = await User.create({
      name: "Test User One",
      email: "userone@example.com",
      password: "hashedpassword123",
    });

    const user2 = await User.create({
      name: "Test User Two",
      email: "usertwo@example.com",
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
  });

  test("POST /api/urls - should create a short URL", async () => {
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

  test("POST /api/urls - should reject invalid URLs", async () => {
    const response = await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "not-a-valid-url",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("POST /api/urls - should create a custom alias", async () => {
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

  test("POST /api/urls - should reject duplicate custom aliases", async () => {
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

  test("GET /api/urls - should return only URLs belonging to logged-in user", async () => {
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

  test("GET /:shortCode - should redirect to original URL", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "redirect-test",
      });

    const response = await request(app)
      .get("/redirect-test");

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(
      "https://www.youtube.com"
    );
  });

    test("GET /:shortCode - should save click analytics", async () => {
    await request(app)
      .post("/api/urls")
      .set("Authorization", `Bearer ${token}`)
      .send({
        originalUrl: "https://www.youtube.com",
        customAlias: "click-test",
      });

    const response = await request(app)
      .get("/click-test")
      .set("User-Agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1")
      .set("Referer", "https://www.google.com/");

    expect(response.statusCode).toBe(302);

    const savedClick = await Click.findOne();

    expect(savedClick).not.toBeNull();
    expect(savedClick.referrer).toBe("https://www.google.com");
    expect(savedClick.deviceType).toBe("Mobile");

    const savedUrl = await URL.findOne({ shortCode: "click-test" });

    expect(savedUrl.clickCount).toBe(1);
  });

  test("GET /:shortCode - should redirect even if click recording fails", async () => {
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

    const response = await request(app).get("/click-failure");

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("https://www.youtube.com");

    clickSpy.mockRestore();
  });

  test("GET /:shortCode - should redirect even if click counter update fails", async () => {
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

    const response = await request(app).get("/counter-failure");

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("https://www.youtube.com");

    updateSpy.mockRestore();
  });
});
