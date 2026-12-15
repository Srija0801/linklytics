
const mongoose = require("mongoose");

const clickSchema = new mongoose.Schema(
  {
    url: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "URL",
      required: true,
    },

    clickedAt: {
      type: Date,
      default: Date.now,
    },

    referrer: {
      type: String,
      default: "Direct",
    },

    userAgent: {
      type: String,
      default: null,
    },

    deviceType: {
      type: String,
      enum: ["Desktop", "Mobile", "Tablet", "Unknown"],
      default: "Unknown",
    },

    browser: {
      type: String,
      default: "Unknown",
    },

    os: {
      type: String,
      default: "Unknown",
    },
  },
  {
    timestamps: true,
  }
);

clickSchema.index({ url: 1, clickedAt: -1 });

const Click = mongoose.model("Click", clickSchema);

module.exports = Click;
