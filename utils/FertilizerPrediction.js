const axios = require("axios");


async function getFertilizerRecommendation(data) {
  try {
    const response = await axios.post(
      "https://fertilizer-recommendation-api-4voi.onrender.com/predict",
      data,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );


    return response.data.predicted_fertilizer;
  } catch (error) {
    console.error("Error fetching fertilizer recommendation:", error.message);
    throw error;
  }
}




  module.exports={getFertilizerRecommendation};
