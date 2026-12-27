const mongoose = require('mongoose');

const drawingSchema = new mongoose.Schema(
    {
        image: {
            type: String,
            required: true,
        },
        site: {
            type: String,
            default: "github"
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Drawing', drawingSchema);