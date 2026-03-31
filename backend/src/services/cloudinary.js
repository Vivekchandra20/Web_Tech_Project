const { v2: cloudinary } = require("cloudinary");

const applyCloudinaryConfig = () => {
  const hasUrlConfig =
    typeof process.env.CLOUDINARY_URL === "string" &&
    process.env.CLOUDINARY_URL.startsWith("cloudinary://");
  const hasSplitConfig =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  if (hasSplitConfig) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });
    return;
  }

  if (hasUrlConfig) {
    const parsed = new URL(process.env.CLOUDINARY_URL);
    const cloudName = parsed.hostname;
    const apiKey = decodeURIComponent(parsed.username || "");
    const apiSecret = decodeURIComponent(parsed.password || "");

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true
    });
  }
};

const isCloudinaryConfigured = () => {
  applyCloudinaryConfig();
  const current = cloudinary.config();
  return Boolean(current.cloud_name && current.api_key && current.api_secret);
};

const uploadImageToCloudinary = async (filePath, folder = "propertyhub/properties") => {
  if (!isCloudinaryConfigured()) {
    throw new Error("CLOUDINARY_URL is not configured.");
  }

  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: "image"
  });

  return result.secure_url;
};

module.exports = {
  uploadImageToCloudinary,
  isCloudinaryConfigured
};
