
const URL = require("../models/URL");
const Click = require("../models/Click");

const createUrl = async ({ userId, originalUrl, customAlias, expiresAt }) => {
  const { nanoid } = await import("nanoid");

  const isCustomAlias = Boolean(customAlias);
  const maxAttempts = 5;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const shortCode = isCustomAlias ? customAlias : nanoid(8);

    try {
      return await URL.create({
        user: userId,
        originalUrl,
        shortCode,
        customAlias: customAlias || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      });
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      if (isCustomAlias) {
        const aliasError = new Error("This custom alias is already taken");
        aliasError.statusCode = 409;
        throw aliasError;
      }

      if (attempt === maxAttempts - 1) {
        console.error("Nanoid collision retries exhausted:", error);
        throw error;
      }
    }
  }
};

const findUrlByShortCode = async (shortCode) => {
  return URL.findOne({ shortCode });
};

const getUserUrls = async (userId) => {
  const urls = await URL.find({ user: userId }).sort({ createdAt: -1 });

  const clickCounts = urls.length
    ? await Click.aggregate([
        { $match: { url: { $in: urls.map((url) => url._id) } } },
        {
          $group: {
            _id: "$url",
            count: { $sum: 1 },
          },
        },
      ])
    : [];

  const clickCountsByUrl = new Map(
    clickCounts.map(({ _id, count }) => [_id.toString(), count])
  );

  return { urls, clickCountsByUrl };
};

const deleteUserUrl = async (shortCode, userId) => {
  const session = await URL.startSession();

  try {
    let deleted = false;

    await session.withTransaction(async () => {
      const url = await URL.findOne({
        shortCode,
        user: userId,
      }).session(session);

      if (!url) {
        return;
      }

      await Click.deleteMany({ url: url._id }, { session });

      const result = await URL.deleteOne(
        {
          _id: url._id,
          user: userId,
        },
        { session }
      );

      if (result.deletedCount !== 1) {
        throw new Error("URL deletion failed");
      }

      deleted = true;
    });

    return deleted;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createUrl,
  findUrlByShortCode,
  getUserUrls,
  deleteUserUrl,
};
