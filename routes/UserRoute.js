const express = require("express");
const {
  Register,
  Login,
  ProductPost,
  GetUserDetails,
  GetProductsByUser,
  GetOrdersToUser,
  GetFertilizer,
} = require("../controllers/User");
const JWTAuth = require("../middlewares/JWTAuth");

const User = require("../models/User");

const UserRoute = express.Router();
UserRoute.post("/productpost", JWTAuth, ProductPost);
UserRoute.post("/register", Register);
UserRoute.post("/login", Login);
UserRoute.get("/getUserDetails", JWTAuth, GetUserDetails);
UserRoute.get("/getProductListByUser", JWTAuth, GetProductsByUser);
UserRoute.get("/getOrdersToUser", JWTAuth, GetOrdersToUser);
UserRoute.post("/getFertilizerPrediction", GetFertilizer);

module.exports = UserRoute;
