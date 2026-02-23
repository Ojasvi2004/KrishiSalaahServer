const express=require('express');
const { Register, Login, GetProducts, GetProductDetails, MakeOrder, GetBuyerDetails, GetOrdersOfBuyer, GetBuyerByID } = require('../controllers/Buyer');
const JWTAuth = require('../middlewares/JWTAuth');

const BuyerRoute=express.Router();

BuyerRoute.post('/register',Register);
BuyerRoute.post('/login',Login);
BuyerRoute.get('/fetchProducts',JWTAuth,GetProducts);
BuyerRoute.post('/getproduct',JWTAuth,GetProductDetails);
BuyerRoute.post('/order',JWTAuth,MakeOrder);
BuyerRoute.get('/getBuyerDetails',JWTAuth,GetBuyerDetails);
BuyerRoute.get('/getBuyerOrders',JWTAuth,GetOrdersOfBuyer);
BuyerRoute.get('/getBuyerById',GetBuyerByID);
module.exports={BuyerRoute};


