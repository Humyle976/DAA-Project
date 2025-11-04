const mongoose = require("mongoose");

const NodeSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  name: { type: String, required: true },
});

module.exports = mongoose.model("Node", NodeSchema);
