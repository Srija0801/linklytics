const getBaseUrl = () => {
  return (
    process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`
  ).replace(/\/+$/, "");
};

const buildShortUrl = (shortCode) => {
  return `${getBaseUrl()}/${shortCode}`;
};

module.exports = {
  getBaseUrl,
  buildShortUrl,
};