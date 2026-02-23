const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    Name: {
      type: String,
      required: true,
    },
    ProfilePhoto: {
      type: String,
    },
    Address: {
      village: { type: String, required: true },
      district: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    PhoneNo: {
      type: Number,
      required: true,
    },
    Password: {
      type: String,
      required: true,
    },
    ListedProducts: {
      type: [
        {
          productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
          },
          quantity: {
            type: Number,
          },
        },
      ],
    },
    Orders: {
      type: [
        {
          OrderID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
          },
        },
      ],
    },
    ratings: [
      {
        vendor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        rating: { type: Number, min: 1, max: 5 },
        review: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const User = new mongoose.model("User", UserSchema);

module.exports = User;
