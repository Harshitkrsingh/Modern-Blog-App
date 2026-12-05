const jwt = require("jsonwebtoken");
require("dotenv").config();

async function generatejwt(payload) {
  let token = await jwt.sign(payload, process.env.JWT_SECRET_KEY);
  return token;
}
module.exports = generatejwt;
