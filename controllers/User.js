const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Access_Expirey = "3h";
const Refresh_Expirey = "7d";

const Product = require("../models/Product");
const User = require("../models/User");
const { getFertilizerRecommendation } = require("../utils/FertilizerPrediction");

const GenerateToken = async (phone, password) => {
  try {
    const Usertemp = await User.findOne({ PhoneNo: phone });

    if (!Usertemp) {
      throw new Error("User does not exists");
    }
    const payloadAccess = { phone, _id: Usertemp._id };
    const payloadRefresh = { _id: Usertemp._id };

    const AccessToken = jwt.sign(payloadAccess, process.env.JWTSECRET_Access, {
      expiresIn: Access_Expirey,
    });

    const RefreshToken = jwt.sign(
      payloadRefresh,
      process.env.JWTSECRET_Refresh,
      { expiresIn: Refresh_Expirey }
    );

    return { AccessToken, RefreshToken };
  } catch (error) {
    throw new Error(`Error generating tokens: ${error.message}`);
  }
};

const HashPassword = async (password) => {
  const saltRounds = 10;

  const salt = await bcrypt.genSalt(saltRounds);

  const hashPassword = await bcrypt.hash(password, salt);
  return hashPassword;
};

const Register = async (req, res) => {
  const { name, phone, password, village, district, state, pincode } = req.body;

  if (
    !name ||
    !phone ||
    !password ||
    !village ||
    !district ||
    !state ||
    !pincode
  ) {
    return res
      .status(401)
      .json({ success: false, message: "All fields are reuired" });
  }
  try {
    const ExistingUser = await User.findOne({ PhoneNo: phone });

    if (ExistingUser) {
      return res.status(401).json({
        success: false,
        message: "Phone Number is Already Registered",
      });
    } else {
      const MyUser = new User({
        Name: name,
        PhoneNo: phone,
        Password: await HashPassword(password),
        Address: {
          village: village,
          district: district,
          state: state,
          pincode: pincode,
        },
      });

      await MyUser.save();

      const { AccessToken, RefreshToken } = await GenerateToken(
        phone,
        password
      );
      return res
        .status(201)
        .json({
          success: true,
          message: "User Created",
          AccessToken,
          RefreshToken,
          _id: MyUser._id,
        });
    }
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: `Error Occured while registering: ${error}`,
    });
  }
};

const Login = async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res
      .status(401)
      .json({ success: false, message: "All fields are reuired" });
  }

  try {
    const Usertemp = await User.findOne({ PhoneNo: phone });

    if (!Usertemp) {
      return res
        .status(402)
        .json({ success: false, message: "User does not exists" });
    }

    const passwordHashed = Usertemp.Password;

    const TrueCredentials = await bcrypt.compare(password, passwordHashed);

    if (TrueCredentials) {
      const { RefreshToken, AccessToken } = await GenerateToken(
        phone,
        password
      );

      res.status(200).json({
        success: true,
        message: "Login Successfull",
        AccessToken,
        RefreshToken,
        _id: Usertemp._id,
      });
    } else {
      res.status(403).json({ success: false, message: "Wrong Credentials" });
    }
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: `Error Occured while registering: ${error}`,
    });
  }
};

const ProductPost = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      quantity,
      currentQuantity,
      unit,
      pricePerUnit,
      images,
      location,
      availability,
      listedBy,
    } = req.body;

    const farmer = req.user._id;

    if (!farmer || !name || !category || !quantity || !unit || !pricePerUnit) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const newProduct = new Product({
      farmer: farmer,
      productName: name,
      category: category,
      description: description,
      quantity: quantity,
      currentQuantity: quantity,
      unit: unit,
      pricePerUnit: pricePerUnit,
      images: images,
      location: location,
      availability: availability,
      listedBy: listedBy,
    });

    await newProduct.save();

    return res.status(201).json({
      success: true,
      message: "Product posted successfully",
    });
  } catch (error) {
    console.error("Error posting product:", error);
    return res.status(500).json({
      success: false,
      message: "Error posting product",
      error: error.message,
    });
  }
};

const GetUserDetails = async (req, res) => {
  try {
    const userId = req.user._id;

    if (!userId) {
      res.status(403).json({ success: false, message: "Invalid User" });
    } else {
      const Usertemp = await User.findOne({ _id: userId });

      res
        .status(200)
        .json({ success: true, message: "User Details Fetched", Usertemp });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching user details",
      error: error.message,
    });
  }
};

const GetProductsByUser = async (req, res) => {
  try {
    const UserId = req.user._id;

    if (!UserId) {
      return res.status(500).json({
        success: false,
        message: "Cannot get user",
        error: error.message,
      });
    }

    const ProductList = await Product.find({ farmer: UserId });

    if (!ProductList || ProductList.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found for this user",
      });
    }

    return res
      .status(200)
      .json({
        success: true,
        message: "Your Product List is here",
        ProductList,
      });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching Product List",
      error: error.message,
    });
  }
};

const GetOrdersToUser = async (req, res) => {
  try {
    const UserId = req.user._id;

    if (!UserId) {
      return res.status(500).json({
        success: false,
        message: "Cannot get user",
        error: error.message,
      });
    }

    const usertemp = await User.findById(UserId).populate("Orders.OrderID");
    console.log(usertemp);

    if (!usertemp) {
      return res.status(500).json({
        success: false,
        message: "User Does Not Exists",
        error: error.message,
      });
    }

    const ordersToUser = await usertemp.Orders.map((o) => o.OrderID);

    return res
      .status(200)
      .json({ success: true, message: "OrderList for User", ordersToUser });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching order list",
      error: error.message,
    });
  }
};

const GetFertilizer = async (req, res) => {
  try {
    const {
      Temparature,
      Humidity,
      Moisture,
      Soil_Type,
      Crop_Type,
      Nitrogen,
      Potassium,
      Phosphorous,
    } = req.body;

  const Input_Data = {
  Temparature,
  Humidity,
  Moisture,
  Soil_Type,
  Crop_Type,
  Nitrogen,
  Potassium,
  Phosphorous,
};



    const PredictedAns=await getFertilizerRecommendation(Input_Data);

    if (!PredictedAns) 
    {
      return res.status(500).json({
      success: false,
      message: "Error fetching prediction",
      
    });
    }
    else{
      return res.status(200).json({success:true,PredictedAns});
    }

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in prediction",
      error: error.message,
    });
  }
};

module.exports = {
  Register,
  Login,
  ProductPost,
  GetUserDetails,
  GetOrdersToUser,
  GetProductsByUser,
  GetFertilizer,
};
