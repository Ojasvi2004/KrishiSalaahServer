


const express = require("express");
const PlantRouter = express.Router();
const upload = require("../middlewares/multer");
const axios = require("axios");

PlantRouter.post("/detect", upload.single("image"), async (req, res) => {
  try {
    // Get Cloudinary uploaded file URL
    const imageUrl = req.file.path;

    // Send to Hugging Face
    const response = await axios.post(
      "https://api-inference.huggingface.co/models/linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification",
      { inputs: imageUrl },
      { 
        headers: {
          Authorization: `Bearer ${process.env.HF_TOKEN}`,
        },
      }
    );

    res.json({
      cloudinaryUrl: imageUrl,
      prediction: response.data,
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

module.exports = PlantRouter;


