
const mongoose=require("mongoose")
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const dotenv=require("dotenv")
require("dotenv").config()
//console.log(process.env)
async function dbconnect(){
    try {
        await mongoose.connect(process.env.DB_URL)
        console.log("db connected");
    } catch (err) {
        console.log("error agya dbconnect me");
        console.log(err.message);
    }
}
module.exports=dbconnect

