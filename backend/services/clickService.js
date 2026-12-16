
const UAParser = require("ua-parser-js");
const Click = require("../models/Click");
const URL = require("../models/URL");

const recordClick = async (urlId, req) => {
  const userAgent = req.get("user-agent") || "";

  const parser = new UAParser(userAgent);
  const parsedAgent = parser.getResult();

  let deviceType = "Unknown";

  if (parsedAgent.device.type === "mobile") {
    deviceType = "Mobile";
  } else if (parsedAgent.device.type === "tablet") {
    deviceType = "Tablet";
  }

  let referrer = "Direct";
  const refererHeader = req.get("referer");

  if (refererHeader) {
    try {
      referrer = new globalThis.URL(refererHeader).origin;
    } catch {
      referrer = "Unknown";
    }
  }

  await Click.create({
    url: urlId,
    referrer,
    userAgent: userAgent || null,
    deviceType,
    browser: parsedAgent.browser.name || "Unknown",
    os: parsedAgent.os.name || "Unknown",
  });

  await URL.updateOne(
    { _id: urlId },
    { $inc: { clickCount: 1 } }
  );
};

module.exports = { recordClick };
