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
        music: {
            title: { type: String, trim: true, maxlength: 150 },
            artist: { type: String, trim: true, maxlength: 150 },
            cover: { type: String, trim: true },
            url: { type: String, trim: true, maxlength: 500 },
            platform: { type: String, trim: true },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);