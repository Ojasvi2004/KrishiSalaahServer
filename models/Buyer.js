const mongoose=require('mongoose');
const { Order,OrderSchema } = require('./OrderSchema');

const BuyerSchema= new mongoose.Schema({
    Name:{
        type:String,
        required:true,
    },
    ProfilePhoto:{
        type:String,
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
    PhoneNo:{
        type:Number,
        required:true,
    },
    Password:{
        type:String,
        required:true,
    },
    Cart:{
        type:[OrderSchema],
    },
    Orders:{
           type:[
               {
                   OrderID:{ 
                       type:mongoose.Schema.Types.ObjectId, ref:"Order"
                   },
               }
           ]
       },
},{
    timestamps:true,
})

const Buyer=new mongoose.model("Buyer",BuyerSchema);

module.exports={Buyer};