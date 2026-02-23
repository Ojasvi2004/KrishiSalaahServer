const express= require('express');
const jwt=require('jsonwebtoken');
//Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
//Refresh-Token: eyJhY2Nlc3MiOiJhbmd1bGFyX3JlZnJlc2giLCJleHAiOjE3MD...


const JWTAuth=async (req,res,next) => 
{
    try {
         const auth = req.headers["authorization"];

        if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Login to authenticate yourself.",
      });
    }
        const AccessToken = auth.split(" ")[1];
        // console.log(AccessToken)

        const decoded_token= jwt.verify(AccessToken,process.env.JWTSECRET_Access);

        if (decoded_token._id) 
        {
            console.log("User verified");
            req.user=decoded_token;
            console.log(req.body,req.user);
            next();    
        }
        else{
            res.status(400).json({success:false,message:"Invalid Access Token"});
        }
        
    } catch (error) {
        return res.status(405).json({success:false,message:`${error.message} This is JWTAuth error`});
    }
}

module.exports=JWTAuth;
