
const jwt = require("jsonwebtoken");
const User = require("../../models/User");

const createTestUser = async ({
  name = "Test User",
  email = "test@example.com",
  password = "hashedpassword123",
} = {}) => {
  const user = await User.create({
    name,
    email,
    password,
  });

  const token = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
      algorithm: "HS256",
    }
  );

  return { user, token };
};

module.exports = { createTestUser };
