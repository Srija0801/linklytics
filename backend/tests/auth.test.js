
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

describe("Authentication API", () => {
  const user = {
    name: "Test User",
    email: "testuser@example.com",
    password: "TestPassword@123",
  };

  let token;

  test("POST /api/auth/register - should register a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe(user.email);
    expect(response.body.user.password).toBeUndefined();
  });

  test("POST /api/auth/register - should reject duplicate email", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(user);

    const response = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });

  test("POST /api/auth/login - should login with valid credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(user);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: user.password,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();

    token = response.body.token;
  });

  test("POST /api/auth/login - should reject invalid password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(user);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: "WrongPassword@123",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });
  test("GET /api/auth/me - should return current user with valid token", async () => {
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");
  const jwt = require("jsonwebtoken");

  const hashedPassword = await bcrypt.hash("TestPassword@123", 12);

  const createdUser = await User.create({
    name: user.name,
    email: user.email,
    password: hashedPassword,
  });

  const token = jwt.sign(
    { userId: createdUser._id },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
      algorithm: "HS256",
    }
  );

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

  expect(response.statusCode).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.user.email).toBe(user.email);
});
test("GET /api/auth/me - should reject requests without token", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });


test("GET /api/auth/me - should reject an invalid token", async () => {
  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", "Bearer invalid.token.value");

  expect(response.statusCode).toBe(401);
  expect(response.body.success).toBe(false);
});


test("GET /api/auth/me - should reject an expired token", async () => {
  const expiredToken = jwt.sign(
    { userId: "507f1f77bcf86cd799439011" },
    process.env.JWT_SECRET,
    {
      expiresIn: "-1s",
      algorithm: "HS256",
    }
  );

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${expiredToken}`);

  expect(response.statusCode).toBe(401);
  expect(response.body.success).toBe(false);
});

});
