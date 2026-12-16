const mongoose = require("mongoose");

module.exports = async () => {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai_agent";
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected (database: ${mongoose.connection.name})`);
  } catch (e) {
    console.error("MongoDB connection failed:", e.message);
    console.error(uri.startsWith("mongodb+srv")
      ? "Atlas: check the username and password in MONGO_URI, and add your IP under Network Access."
      : "Start your local MongoDB server, or set MONGO_URI in .env to your Atlas string.");
    process.exit(1);
  }
};
