
const Click = require("../models/Click");

const getUrlAnalytics = async (urlId) => {
  const totalClicks = await Click.countDocuments({
    url: urlId,
  });

  const deviceStats = await Click.aggregate([
    { $match: { url: urlId } },
    {
      $group: {
        _id: "$deviceType",
        count: { $sum: 1 },
      },
    },
  ]);

  const browserStats = await Click.aggregate([
    { $match: { url: urlId } },
    {
      $group: {
        _id: "$browser",
        count: { $sum: 1 },
      },
    },
  ]);

  const osStats = await Click.aggregate([
    { $match: { url: urlId } },
    {
      $group: {
        _id: "$os",
        count: { $sum: 1 },
      },
    },
  ]);

  const referrerStats = await Click.aggregate([
    { $match: { url: urlId } },
    {
      $group: {
        _id: "$referrer",
        count: { $sum: 1 },
      },
    },
  ]);

  const clicksOverTime = await Click.aggregate([
    { $match: { url: urlId } },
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

  return {
    totalClicks,
    deviceStats,
    browserStats,
    osStats,
    referrerStats,
    clicksOverTime,
  };
};

module.exports = { getUrlAnalytics };
