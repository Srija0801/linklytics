
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
  createShortUrl,
  redirectUrl,
  getMyUrls,
  getUrlAnalytics,
  deleteShortUrl,
} = require("../controllers/urlController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

const createUrlLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many URLs created. Please try again later.",
  },
});

// Protected URL creation
router.post("/", protect, createUrlLimiter, createShortUrl);

router.get("/", protect, getMyUrls);

router.delete("/:shortCode", protect, deleteShortUrl);

// Protected URL analytics
router.get("/:shortCode/analytics", protect, getUrlAnalytics);

// Public URL redirection
router.get("/:shortCode", redirectUrl);



module.exports = router;
