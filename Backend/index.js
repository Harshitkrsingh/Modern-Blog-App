require("dotenv").config()
const express = require("express");
const cors = require("cors");
const dbconnect = require("./config/dbconnect");
const userrouter = require("./routes/userroutes");
const blogrouter = require("./routes/blogroutes");
const cloudinaryconfig = require("./config/cloudinaryconfig");
const app = express();
app.use(express.json());
app.use(cors({origin:process.env.FRONTEND_URL}));

const PORT=process.env.PORT

app.use("/api/v1", userrouter);
app.use("/api/v1", blogrouter);

//Blogs data

//Users Data

app.listen(PORT, () => {
  console.log("server started");
  dbconnect();
  cloudinaryconfig();
});
