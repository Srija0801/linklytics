
const URL = require("../models/URL");
const { createUrlSchema } = require("../validators/urlValidator");
const UAParser = require("ua-parser-js");
const Click = require("../models/Click");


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
const maxAttempts = 5;
let url;

for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
  const shortCode = isCustomAlias ? customAlias : nanoid(8);

  try {
    url = await URL.create({
      user: req.user.userId,
      originalUrl,
      shortCode,
      customAlias: customAlias || null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });
    break;
  } catch (error) {
    if (error.code !== 11000) throw error;

    if (isCustomAlias) {
      return res.status(409).json({
        success: false,
        message: "This custom alias is already taken",
      });
    }

    if (attempt === maxAttempts - 1) {
      console.error("Nanoid collision retries exhausted:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
}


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
    // 4. Parse visitor information
// 4. Record click analytics
const Click = require("../models/Click");

try {
  const userAgent = req.get("user-agent") || "";

  const parser = new UAParser(userAgent);
  const parsedAgent = parser.getResult();

 let deviceType = "Unknown";

if (parsedAgent.device.type === "mobile") {
  deviceType = "Mobile";
} else if (parsedAgent.device.type === "tablet") {
  deviceType = "Tablet";
}

  // Store only the referrer origin
  let referrer = "Direct";

const refererHeader = req.get("referer");

if (refererHeader) {
  try {
    referrer = new globalThis.URL(refererHeader).origin;
  } catch {
    referrer = "Unknown";
  }
}

console.log("Final Referrer:", referrer);
  // Save click event
  await Click.create({
    url: url._id,
    referrer,
    userAgent: userAgent || null,
    deviceType,
    browser: parsedAgent.browser.name || "Unknown",
    os: parsedAgent.os.name || "Unknown",
  });

  // Update denormalized click counter
  await URL.updateOne(
    { _id: url._id },
    { $inc: { clickCount: 1 } }
  );
} catch (analyticsError) {
  console.error("Click analytics recording failed:", analyticsError);
}

// 5. Redirect even if analytics recording fails
return res.redirect(302, url.originalUrl);
  } catch (error) {
    console.error("URL redirection error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to redirect",
    });
  }
};



const getMyUrls = async (req, res) => {
  try {
    // Find URLs belonging only to the logged-in user
    const urls = await URL.find({
      user: req.user.userId,
    }).sort({ createdAt: -1 });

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

    return res.status(200).json({
      success: true,
      count: urls.length,
      data: urls.map((url) => {
        const baseUrl = (
          process.env.BASE_URL ||
          `http://localhost:${process.env.PORT || 5000}`
        ).replace(/\/+$/, "");

        return {
          id: url._id,
          originalUrl: url.originalUrl,
          shortCode: url.shortCode,
          shortUrl: `${baseUrl}/${url.shortCode}`,
          customAlias: url.customAlias,
          clickCount: clickCountsByUrl.get(url._id.toString()) ?? 0,
          expiresAt: url.expiresAt,
          isActive: url.isActive,
          createdAt: url.createdAt,
        };
      }),
    });
  } catch (error) {
    console.error("Get URLs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch URLs",
    });
  }
};


const getUrlAnalytics = async (req, res) => {
  try {
    const { shortCode } = req.params;

    // 1. Find the URL and verify ownership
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

    // 2. Get total clicks
    const Click = require("../models/Click");

    const totalClicks = await Click.countDocuments({
      url: url._id,
    });

    // 3. Get clicks grouped by device
    const deviceStats = await Click.aggregate([
      { $match: { url: url._id } },
      {
        $group: {
          _id: "$deviceType",
          count: { $sum: 1 },
        },
      },
    ]);

    // 4. Get clicks grouped by browser
    const browserStats = await Click.aggregate([
      { $match: { url: url._id } },
      {
        $group: {
          _id: "$browser",
          count: { $sum: 1 },
        },
      },
    ]);

    // 5. Get clicks grouped by operating system
    const osStats = await Click.aggregate([
      { $match: { url: url._id } },
      {
        $group: {
          _id: "$os",
          count: { $sum: 1 },
        },
      },
    ]);

    // 6. Get clicks grouped by referrer
    const referrerStats = await Click.aggregate([
      { $match: { url: url._id } },
      {
        $group: {
          _id: "$referrer",
          count: { $sum: 1 },
        },
      },
    ]);

    // 7. Get daily click statistics
    const clicksOverTime = await Click.aggregate([
      { $match: { url: url._id } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$clickedAt",
            },
          },
          clicks: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        totalClicks,
        deviceStats,
        browserStats,
        osStats,
        referrerStats,
        clicksOverTime,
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

module.exports = { createShortUrl, redirectUrl, getMyUrls,  getUrlAnalytics,};
