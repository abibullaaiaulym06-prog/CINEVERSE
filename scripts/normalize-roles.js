require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/movieDB");
  const result = await User.updateMany(
    { $or: [{ role: { $exists: false } }, { role: null }, { role: "" }] },
    { $set: { role: "customer" } }
  );
  const roles = await User.aggregate([
    { $group: { _id: "$role", count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  console.log(`Customer рөліне көшірілді: ${result.modifiedCount}`);
  console.log(JSON.stringify(roles, null, 2));
  await mongoose.disconnect();
})().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
