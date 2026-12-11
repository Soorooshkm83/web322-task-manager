const mongoose = require("mongoose");

async function connectMongoDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
}

module.exports = connectMongoDB;