const axios = require("axios");

const CalculateMean=function (nums) 
{

    if (nums.length===0) {
        return 0;
    }
    var sum=0;
    for (let index = 0; index < nums.length; index++) {
       sum=sum+nums[index];
        
    }

    const mean=sum/nums.length;

    return mean;
}

const WeatherFetchData = async (latitude, longitude, startDate, endDate) => {
  try {
    const response = await axios.get(`https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=2024-09-20&end_date=2025-09-06&daily=temperature_2m_mean,rain_sum,precipitation_sum&hourly=relative_humidity_2m`, {
      params: {
        latitude,
        longitude,
        start_date: startDate,
        end_date: endDate,
        daily: "temperature_2m_mean,rain_sum,precipitation_sum",
        hourly: "relative_humidity_2m",
      },
    });

    console.log("Weather Data:", response.data);
    // // console.log( response.data. latitude);
    console.log("relative_humidity_2m",CalculateMean(response.data[0].hourly.relative_humidity_2m));
    console.log("temperature_2m_mean",CalculateMean(response.data[0].daily. temperature_2m_mean));
     console.log("daily.precipitation_sum",CalculateMean(response.data[0].daily.precipitation_sum));

   
    return response.data;
  } catch (error) {
    console.error("Error occurred while fetching weather data:", error.message);
  }
};

WeatherFetchData(18, 81, "2024-09-20", "2025-09-06");
console.log(CalculateMean([1,2,3,4,5,6,7,8,9,10]));
