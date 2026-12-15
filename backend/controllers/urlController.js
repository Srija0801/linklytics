
const URL = require("../models/URL");
const { createUrlSchema } = require("../validators/urlValidator");

const createShortUrl = async (req, res) => {
  try {
    // 1. Validate request data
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

    // 2. Generate or use custom short code
    const { nanoid } = await import("nanoid");

    const isCustomAlias = Boolean(customAlias);
    const shortCode = customAlias || nanoid(8);

    // 3. Create URL document
    const url = await URL.create({
      user: req.user.userId,
      originalUrl,
      shortCode,
      customAlias: customAlias || null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    // 4. Return shortened URL
    const baseUrl = (
      process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`
    ).replace(/\/+$/, "");

    return res.status(201).json({
      success: true,
      message: "Short URL created successfully",
      data: {
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        customAlias: url.customAlias,
        expiresAt: url.expiresAt,
        clickCount: url.clickCount,
      },
    });
  } catch (error) {
    console.error("URL creation error:", error);

    // Handle duplicate short codes
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This custom alias is already taken",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    // 1. Find the shortened URL
    const url = await URL.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    // 2. Check whether URL is active
    if (!url.isActive) {
      return res.status(410).json({
        success: false,
        message: "This short URL is no longer active",
      });
    }

    // 3. Check expiration
    if (url.expiresAt && url.expiresAt <= new Date()) {
      return res.status(410).json({
        success: false,
        message: "This short URL has expired",
      });
    }

    // 4. Record click information
    const Click = require("../models/Click");

    await Click.create({
      url: url._id,
      referrer: req.get("referer") || "Direct",
      userAgent: req.get("user-agent") || null,
    });

    // 5. Increment click count
    await URL.updateOne(
      { _id: url._id },
      { $inc: { clickCount: 1 } }
    );

    // 6. Redirect to original URL
    return res.redirect(302, url.originalUrl);
  } catch (error) {
    console.error("URL redirection error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to redirect",
    });
  }
};


module.exports = { createShortUrl, redirectUrl, };
