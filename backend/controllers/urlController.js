
const URL = require("../models/URL");
const { createUrlSchema } = require("../validators/urlValidator");

const {
  createUrl,
  findUrlByShortCode,
  getUserUrls,
  deleteUserUrl,
} = require("../services/urlService");

const { recordClick } = require("../services/clickService");
const { getUrlAnalytics } = require("../services/analyticsService");
const { buildShortUrl } = require("../utils/urlHelper");

// Create a short URL
const createShortUrl = async (req, res) => {
  try {
    const validation = createUrlSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const { originalUrl, customAlias, expiresAt } = validation.data;

    const url = await createUrl({
      userId: req.user.userId,
      originalUrl,
      customAlias,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      message: "Short URL created successfully",
      data: {
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: buildShortUrl(url.shortCode),
        customAlias: url.customAlias,
        expiresAt: url.expiresAt,
        clickCount: url.clickCount,
      },
    });
  } catch (error) {
    console.error("URL creation error:", error);

    if (error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Redirect to the original URL
const redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await findUrlByShortCode(shortCode);

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    if (!url.isActive) {
      return res.status(410).json({
        success: false,
        message: "This short URL is no longer active",
      });
    }

    if (url.expiresAt && url.expiresAt <= new Date()) {
      return res.status(410).json({
        success: false,
        message: "This short URL has expired",
      });
    }

    // Redirect even if click analytics recording fails
    try {
      await recordClick(url._id, req);
    } catch (analyticsError) {
      console.error("Click analytics recording failed:", analyticsError);
    }

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    console.error("URL redirection error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to redirect",
    });
  }
};

// Get all URLs belonging to the logged-in user
const getMyUrls = async (req, res) => {
  try {
    const { urls, clickCountsByUrl } = await getUserUrls(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      count: urls.length,
      data: urls.map((url) => ({
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: buildShortUrl(url.shortCode),
        customAlias: url.customAlias,
        clickCount: clickCountsByUrl.get(url._id.toString()) ?? 0,
        expiresAt: url.expiresAt,
        isActive: url.isActive,
        createdAt: url.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get URLs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch URLs",
    });
  }
};

// Delete a short URL
const deleteShortUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const deleted = await deleteUserUrl(
      shortCode,
      req.user.userId
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Short URL deleted successfully",
    });
  } catch (error) {
    console.error("URL deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete URL",
    });
  }
};

// Get analytics for a short URL
const getUrlAnalyticsController = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await URL.findOne({
      shortCode,
      user: req.user.userId,
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    const analytics = await getUrlAnalytics(url._id);

    return res.status(200).json({
      success: true,
      data: {
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        ...analytics,
      },
    });
  } catch (error) {
    console.error("URL analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch URL analytics",
    });
  }
};

module.exports = {
  createShortUrl,
  redirectUrl,
  getMyUrls,
  deleteShortUrl,
  getUrlAnalytics: getUrlAnalyticsController,
};
