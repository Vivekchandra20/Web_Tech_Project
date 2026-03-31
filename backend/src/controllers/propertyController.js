const Property = require("../models/Property");
const fs = require("fs/promises");
const { uploadImageToCloudinary, isCloudinaryConfigured } = require("../services/cloudinary");

const buildFilters = (query) => {
  const filters = {};

  const listingType = query.type || query.listingType;
  if (listingType) {
    filters.type = listingType;
  }

  if (query.propertyType) {
    filters.propertyType = query.propertyType;
  }

  if (query.sellerId) {
    filters.seller = query.sellerId;
  }

  if (query.search) {
    const searchRegex = new RegExp(query.search, "i");
    filters.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { address: searchRegex }
    ];
  }

  if (query.minPrice || query.maxPrice) {
    filters.price = {};
    if (query.minPrice) {
      filters.price.$gte = Number(query.minPrice);
    }
    if (query.maxPrice) {
      filters.price.$lte = Number(query.maxPrice);
    }
  }

  return filters;
};

exports.createProperty = async (req, res, next) => {
  try {
    const {
      title,
      description,
      price,
      area,
      propertyType,
      address,
      lat,
      lng
    } = req.body;
    const type = req.body.type || req.body.listingType;

    if (!title || !description || !price || !area || !type || !address) {
      return res.status(400).json({ message: "Missing required property fields." });
    }

    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude are required." });
    }

    if ((req.files || []).length && !isCloudinaryConfigured()) {
      return res.status(500).json({
        message: "Cloudinary is not configured. Please set CLOUDINARY_URL in .env."
      });
    }

    const images = await Promise.all(
      (req.files || []).map((file) => uploadImageToCloudinary(file.path, "propertyhub/properties"))
    );

    const property = await Property.create({
      seller: req.user.id,
      title,
      description,
      price: Number(price),
      area: Number(area),
      propertyType,
      type,
      address,
      images,
      location: {
        latitude: Number(lat),
        longitude: Number(lng)
      },
      geo: {
        type: "Point",
        coordinates: [Number(lng), Number(lat)]
      }
    });

    res.status(201).json(property);
  } catch (error) {
    next(error);
  } finally {
    await Promise.allSettled(
      (req.files || []).map(async (file) => {
        if (file.path) {
          await fs.unlink(file.path);
        }
      })
    );
  }
};

exports.getProperties = async (req, res, next) => {
  try {
    const filters = buildFilters(req.query);

    if (req.query.lat && req.query.lng) {
      const maxDistance = req.query.maxDistance ? Number(req.query.maxDistance) : 8000;
      filters.geo = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [Number(req.query.lng), Number(req.query.lat)]
          },
          $maxDistance: maxDistance
        }
      };
    }

    const properties = await Property.find(filters)
      .populate("seller", "name email")
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(properties);
  } catch (error) {
    next(error);
  }
};

exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate("seller", "name email")
      .populate("comments.user", "name email");
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }
    res.json(property);
  } catch (error) {
    next(error);
  }
};

exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }

    if (property.seller.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed to delete this listing." });
    }

    await property.deleteOne();
    res.json({ message: "Property deleted." });
  } catch (error) {
    next(error);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const text = req.body?.text?.trim();
    if (!text) {
      return res.status(400).json({ message: "Comment text is required." });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }

    property.comments.push({ user: req.user.id, text });
    await property.save();

    const updated = await Property.findById(req.params.id)
      .populate("seller", "name email")
      .populate("comments.user", "name email");

    res.status(201).json(updated);
  } catch (error) {
    next(error);
  }
};

exports.editComment = async (req, res, next) => {
  try {
    const text = req.body?.text?.trim();
    if (!text) {
      return res.status(400).json({ message: "Comment text is required." });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }

    const comment = property.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed to edit this comment." });
    }

    comment.text = text;
    await property.save();

    const updated = await Property.findById(req.params.id)
      .populate("seller", "name email")
      .populate("comments.user", "name email");

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }

    const comment = property.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed to delete this comment." });
    }

    comment.deleteOne();
    await property.save();

    const updated = await Property.findById(req.params.id)
      .populate("seller", "name email")
      .populate("comments.user", "name email");

    res.json(updated);
  } catch (error) {
    next(error);
  }
};
