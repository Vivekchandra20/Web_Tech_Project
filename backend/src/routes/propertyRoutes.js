const express = require("express");
const {
	createProperty,
	getProperties,
	getPropertyById,
	deleteProperty,
	addComment,
	editComment,
	deleteComment
} = require("../controllers/propertyController");
const { auth, requireSeller } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/", getProperties);
router.post("/:id/comments", auth, addComment);
router.patch("/:id/comments/:commentId", auth, editComment);
router.delete("/:id/comments/:commentId", auth, deleteComment);

router.get("/:id", getPropertyById);
router.post("/", auth, requireSeller, upload.array("images", 6), createProperty);
router.delete("/:id", auth, requireSeller, deleteProperty);

module.exports = router;
