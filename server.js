const express = require("express");
const cors = require("cors");
const DBconnect = require("./configurations/mongoAtlas");
const User = require("./routes/UserRoute");
const { BuyerRoute } = require("./routes/BuyerRoute");
const dotenv=require('dotenv');
const PlantRouter = require("./utils/PlantDiseaseDetection");
const app = express();

const port = 5000;

app.use(
  cors({
    methods: ["PUT", "POST", "GET", "DELETE"],
    credentials: true,
  })
);
dotenv.config();
DBconnect();

app.get("/", (req, res) => {
  res.send("hello krishi salah");
});

app.use(express.json());

app.use("/user", User);
app.use("/buyer", BuyerRoute);
app.use('/plant',PlantRouter);

app.listen(port, () => {
  console.log(`Server running on port http://localhost:${port}`);
});
