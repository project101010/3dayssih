import express from "express";
import upload from "../utils/multer.js";

const router = express.Router();

// Single file upload (image, video, or audio)
router.post("/upload", upload.single("file"), (req, res) => {
  try {
    res.status(200).json({
      message: "File uploaded successfully!",
      url: req.file.path, // Cloudinary URL
      type: req.file.mimetype,
    });
  } catch (err) {
    res.status(500).json({ message: "Upload failed", error: err });
  }
});

export default router;
