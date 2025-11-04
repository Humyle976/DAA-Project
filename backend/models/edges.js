const mongoose = require("mongoose");

const EdgeSchema = new mongoose.Schema({
    from: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Node",
        required: true,
    },
    to: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Node",
        required: true,
    },
    weight: {
        type: Number,
        required: true,
        min: 0,
    },
    name: { type: String },
});

EdgeSchema.index({ from: 1, to: 1 }, { unique: true });

module.exports = mongoose.model("Edge", EdgeSchema);