const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "Grains",
        "Vegetables",
        "Fruits",
        "Dairy",
        "Poultry",
        "Livestock",
        "Other",
      ],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    currentQuantity: {
      type: Number,
    },
    unit: {
      type: String,
      enum: ["kg", "litre", "dozen", "quintal", "piece"],
      required: true,
    },
    pricePerUnit: {
      type: Number,
      required: true,
    },
    images: [
      {
        type: String,
      },
    ],
    location: {
      village: { type: String, required: true },
      district: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    availability: {
      type: Boolean,
      default: true,
    },
    listedBy: {
      type: String,
      enum: ["farmer", "cooperative", "dairy-farm"],
      default: "farmer",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
