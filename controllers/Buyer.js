const { Buyer } = require("../models/Buyer");
const Product = require("../models/Product");
const jwt = require("jsonwebtoken");
const Access_Expirey = "3h";
const Refresh_Expirey = "7d";

const bcrypt = require("bcrypt");
const { Order } = require("../models/OrderSchema");
const User = require("../models/User");

const GenerateToken = async (phone, password) => {
  try {
    const BuyerTemp = await Buyer.findOne({ PhoneNo: phone });

    if (!BuyerTemp) {
      throw new Error("Buyer does not exist to generate token");
    } else {
      const payloadAccess = { phone, _id: BuyerTemp._id };
      const payloadRefresh = { _id: BuyerTemp._id };

      const AccessToken = jwt.sign(
        payloadAccess,
        process.env.JWTSECRET_Access,
        {
          expiresIn: Access_Expirey || "1h",
        }
      );

      const RefreshToken = jwt.sign(
        payloadRefresh,
        process.env.JWTSECRET_Refresh,
        {
          expiresIn: Refresh_Expirey || "3d",
        }
      );

      return { AccessToken, RefreshToken };
    }
  } catch (error) {}
};

const HashPassword = async (password) => {
  const saltrounds = 10;
  const salt = await bcrypt.genSalt(saltrounds);
  const HashPassword = await bcrypt.hash(password, salt);

  return HashPassword;
};

const Register = async (req, res) => {
  const { name, phone, password, village, district, state, pincode } = req.body;

  if (!name || !phone || !password) {
    return res
      .status(401)
      .json({ success: false, message: "All fields are required" });
  }

  try {
    const ThisBuyer = await Buyer.findOne({ PhoneNo: phone });

    if (ThisBuyer) {
      return res.status(402).json({
        success: false,
        message: "Phone NUmber is already registered",
      });
    } else {
      const HashedPassword = await HashPassword(password);

      const MyBuyer = new Buyer({
        Name: name,
        PhoneNo: phone,
        Password: HashedPassword,
        Address: {
          village: village,
          state: state,
          district: district,
          pincode: pincode,
        },
      });

      await MyBuyer.save();

      const { AccessToken, RefreshToken } = await GenerateToken(
        phone,
        password
      );

      return res.status(200).json({
        success: true,
        message: "Buyer is registered",
        _id: MyBuyer._id,
        AccessToken,
        RefreshToken,
      });
    }
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: `An Error has occured: ${error}` });
  }
};

const Login = async (req, res) => {
  const { phone, password } = req.body;

  try {
    if (!phone || !password) {
      res
        .status(401)
        .json({ success: false, message: "All fields are required" });
    }
    const MyBuyer = await Buyer.findOne({ PhoneNo: phone });

    if (!MyBuyer) {
      res
        .status(401)
        .json({ success: false, message: "Buyer is not registered." });
    }

    const TrueCredentials = await bcrypt.compare(password, MyBuyer.Password);

    if (TrueCredentials) {
      const { AccessToken, RefreshToken } = await GenerateToken(
        phone,
        password
      );
      res.status(200).json({
        success: true,
        message: "Login Successfull",
        _id: MyBuyer._id,
        AccessToken,
        RefreshToken,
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

const GetProducts = async (req, res) => {
  try {
    const AllProducts = await Product.find({ currentQuantity: { $gt: 0 } });


    if (AllProducts) {
      return res.status(200).json({
        success: true,
        message: "All Products Fetched",
        AllProducts,
      });
    } else {
      return res.status(403).json({
        success: false,
        message: `Error occurred while fetching the products`,
      });
    }
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: `Error occurred while fetching the products-${error}`,
    });
  }
};

const GetProductDetails = async (req, res) => {
  const { _id } = req.body;

  try {
    const ThisProduct = await Product.findOne({ _id: _id });

    if (!ThisProduct) {
      return res.status(400).json({
        success: false,
        message: `Cannot Find the entry of product in database.-${error}`,
      });
    } else {
      return res.status(200).json({
        success: true,
        message: `Here is your required product.`,
        ThisProduct,
      });
    }
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: `Error occurred while fetching this product-${error}`,
    });
  }
};

const MakeOrder = async (req, res) => {
  try {
    const { productId, quantity, price } = req.body;

    if (!productId || !quantity || !price) {
      return res
        .status(401)
        .json({ success: false, message: "All fields are required" });
    }
    const OrderedBy = req.user._id;

    const OrderedProduct = await Product.findOne({ _id: productId });

    const updatedproduct = await Product.findOneAndUpdate(
      { _id: productId, currentQuantity: { $gte: quantity } },
      { $inc: { currentQuantity: -quantity } },
      { new: true }
    );

    if (!updatedproduct) {
      return res.status(400).json({
        success: false,
        message: "Product not found or insufficient stock",
      });
    }

    const order = new Order({
      Product: productId,
      OrderBy: OrderedBy,
      quantity: quantity,
      price: price,
    });

    await order.save();

    const ProductOrdered = await Product.findOne({ _id: productId });

    const SellerId = ProductOrdered.farmer;

    // Append order to Seller (customer)
    await User.findByIdAndUpdate(
      SellerId,
      { $push: { Orders: { OrderID: order._id } } },
      { new: true }
    );

    // Append order to buyer (customer)
    await Buyer.findByIdAndUpdate(
      OrderedBy,
      { $push: { Orders: { OrderID: order._id } } },
      { new: true }
    );

    // console.log(updatedproduct);

    return res.status(200).json({
      success: true,
      message: "Your Order is successfull",
      order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: `Error occurred while ordering-${error}`,
    });
  }
};

const GetBuyerDetails = async (req, res) => {
  try {
    const buyerId = req.user._id;

    if (!buyerId) {
      res.status(403).json({ success: false, message: "Invalid User" });
    } else {
      const Buyertemp = await Buyer.findOne({ _id: buyerId });

      res
        .status(200)
        .json({ success: true, message: "User Details Fetched", Buyertemp });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching user details",
      error: error.message,
    });
  }
};

const GetOrdersOfBuyer = async (req, res) => {
  try {
    const BuyerId = req.user._id;
    if (!BuyerId) {
      return res.status(500).json({
        success: false,
        message: "Error findind the user.",
        error: error.message,
      });
    }

    const OrderList = await Order.find({ OrderBy: BuyerId });

    if (!OrderList) {
      return res.status(404).json({
        success: false,
        message: "No Orders yet",
        error: error.message,
      });
    } else {
      return res
        .status(200)
        .json({ success: true, message: "Your Order List", OrderList });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error Occurred",
      error: error.message,
    });
  }
};

const GetBuyerByID = async (req, res) => {
  try {
    const { BuyerID } = req.body;

    if (!BuyerID) {
      res.status(401).json({ success: false, message: "Invalid Credentials" });
    } else {
      const BuyerTemp = await Buyer.findById(BuyerID);

      return res
        .status(200)
        .json({ success: true, message: "Here is your buyer info", BuyerTemp });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error Occurred",
      error: error.message,
    });
  }
};

module.exports = {
  Register,
  Login,
  GetProducts,
  GetProductDetails,
  MakeOrder,
  GetBuyerDetails,
  GetOrdersOfBuyer,
  GetBuyerByID,
};
