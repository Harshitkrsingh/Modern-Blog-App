const verifytoken = require("../utils/verifytoken");

async function verifyuser(req, res, next) {
 // console.log(req.headers.authorization);
  const reqheader = req.headers.authorization;
  //console.log(reqheader)
  if (!reqheader) {
    return res.status(401).json({success:false, message: "Token missing" });
  }
  let token = req.headers.authorization.split(" ")[1];
  //   let token=req.headers.authorization.replace("bearer ","")
  if (!token) {
    return res.status(400).json({ success: false, message: "please sign in" });
  }
  try {
    let user = await verifytoken(token);
    // console.log("verified user:",user);
    // console.log("userid:",user?.id);

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "please sign in" });
    }
    req.user = user.id;
    next();
  } catch (err) {
    return res.status(400).json({ success: false, message: "invalid token" });
  }
}

module.exports = verifyuser;
