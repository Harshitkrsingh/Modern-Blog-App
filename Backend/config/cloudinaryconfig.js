const cloudinary=require("cloudinary").v2
require("dotenv").config()


async function clodinaryconfig(){
  try {
    await cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
    })
     console.log("cloudinary connected succesfully");
  } catch (err) {
    console.log("error while connecting cloudinary");
    console.log(err.message);
  }
}
module.exports=clodinaryconfig