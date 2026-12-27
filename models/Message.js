const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        site: {
            type: String,
            default: "github"
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);