const portfolioImages = require("./optimize-images.js");

portfolioImages(true).then(() => {
  console.log("Verified display photos, project cards, mobile screenshots and directory preview.");
}).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
