const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const { auth } = require("./middleware/auth");
const { addComment, editComment, deleteComment } = require("./controllers/propertyController");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(bodyParser.json({ limit: "2mb" }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// Keep this explicit route to avoid edge-case misses in nested router matching.
app.post("/api/properties/:id/comments", auth, addComment);
app.patch("/api/properties/:id/comments/:commentId", auth, editComment);
app.delete("/api/properties/:id/comments/:commentId", auth, deleteComment);

app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
