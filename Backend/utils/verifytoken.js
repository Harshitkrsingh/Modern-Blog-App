const jwt = require("jsonwebtoken");
require("dotenv").config()
async function verifytoken(token) {
  try {
    let user = await jwt.verify(token, process.env.JWT_SECRET_KEY);
    // console.log("user.id",user?.id);
    //  console.log("user.id",user?._id);
    //   console.log("user",user);
    return user;
  } catch (err) {
    return false;
  }
}
module.exports = verifytoken;
