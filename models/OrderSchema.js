const mongoose=require('mongoose');

 const OrderSchema= new mongoose.Schema({
    Product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"ProductId",
        required:true,
    },

    OrderBy:{
      type:mongoose.Schema.Types.ObjectId,
      required:true,
      ref:"BuyerId",
    },
  quantity: {
    type: Number,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
},{
    timestamps:true,
})

const Order = mongoose.model("Order", OrderSchema);

module.exports={Order,OrderSchema};