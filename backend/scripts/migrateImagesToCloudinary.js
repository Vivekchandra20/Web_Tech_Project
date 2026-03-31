const path = require("path");
const fs = require("fs/promises");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

const connectDB = require("../src/config/db");
const Property = require("../src/models/Property");
const { uploadImageToCloudinary, isCloudinaryConfigured } = require("../src/services/cloudinary");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const backendRoot = path.join(__dirname, "..");

const isCloudinaryUrl = (url) =>
  typeof url === "string" &&
  /^https?:\/\//i.test(url) &&
  url.includes("res.cloudinary.com");

const resolveLocalImagePath = async (imageRef) => {
  if (!imageRef || typeof imageRef !== "string") {
    return null;
  }

  const normalized = imageRef.replace(/\\/g, "/").replace(/^\/+/, "");
  const withoutUploadsPrefix = normalized.replace(/^uploads\//, "");

  const candidates = [
    path.join(backendRoot, "uploads", withoutUploadsPrefix),
    path.join(backendRoot, "src", "uploads", withoutUploadsPrefix),
    path.join(backendRoot, normalized),
    path.join(backendRoot, "src", normalized)
  ];

  for (const candidate of candidates) {
    try {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) {
        return candidate;
      }
    } catch (_) {
      // Ignore missing candidate path.
    }
  }

  return null;
};

const migrate = async () => {
  if (!isCloudinaryConfigured()) {
    throw new Error("CLOUDINARY_URL is not configured in backend/.env.");
  }

  await connectDB();

  const properties = await Property.find({ images: { $exists: true, $ne: [] } });
  let migratedImages = 0;
  let skippedCloudinary = 0;
  let missingLocalFiles = 0;
  let failedUploads = 0;
  let updatedProperties = 0;

  for (const property of properties) {
    let changed = false;
    const nextImages = [];

    for (const imageRef of property.images) {
      if (isCloudinaryUrl(imageRef)) {
        skippedCloudinary += 1;
        nextImages.push(imageRef);
        continue;
      }

      const localPath = await resolveLocalImagePath(imageRef);
      if (!localPath) {
        missingLocalFiles += 1;
        nextImages.push(imageRef);
        continue;
      }

      try {
        const cloudinaryUrl = await uploadImageToCloudinary(localPath, "propertyhub/migrated");
        nextImages.push(cloudinaryUrl);
        migratedImages += 1;
        changed = true;
      } catch (error) {
        failedUploads += 1;
        nextImages.push(imageRef);
        console.error(`Upload failed for ${localPath}: ${error.message}`);
      }
    }

    if (changed) {
      property.images = nextImages;
      await property.save();
      updatedProperties += 1;
    }
  }

  console.log("Cloudinary migration complete.");
  console.log(`Properties updated: ${updatedProperties}`);
  console.log(`Images migrated: ${migratedImages}`);
  console.log(`Already on Cloudinary: ${skippedCloudinary}`);
  console.log(`Missing local files: ${missingLocalFiles}`);
  console.log(`Failed uploads: ${failedUploads}`);
};

migrate()
  .catch((error) => {
    console.error(`Migration failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
