const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

console.log("WEBHOOK URL CHECK:", process.env.DISCORD_WEBHOOK_URL);

// GET all messages
router.get("/", async (req, res) => {
    try {
        const messages = await Message.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch messages"});
    }
});

// POST a new message
router.post("/", async (req, res) => {
    console.log("POST /api/messages route was hit!")
    try {
        const text = (req.body.text || "").trim();
        const site = req.body.site === "neocities" ? "neocities" : "github";

        if (!text) {
            return res.status(400).json({ error: "Message text is required" });
        }
        if (text.length > 500) {
            return res.status(400).json({ error: "Message text exceeds maximum length of 500 characters" });
        }

        const newMessage = await Message.create({ text, site });

        if (process.env.DISCORD_WEBHOOK_URL) {

            try {
                const discordRes = await fetch(process.env.DISCORD_WEBHOOK_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content: `📬 **New Anon Message:** "${text}"` }),
                });

                if (!discordRes.ok) {
                    const errText = await discordRes.text();
                    console.error("Discord rejected webhook:", discordRes.status, errText);
                } else {
                    console.log("Discord ping sent successfully!");
                }
            } catch (err) {
                console.error("Discord fetch network error:", err);
            }
        }

        res.status(201).json(newMessage);
    } catch (err) {
        res.status(500).json({ error: "Failed to create message" });
    }
});

// DELETE a message
router.delete("/:id", async (req, res) => {
    try {
        const password = req.headers['x-admin-password'];
        console.log("Sent header:", JSON.stringify(password));
        console.log("From .env:", JSON.stringify(process.env.ADMIN_PASSWORD));

        if (!password || password !== process.env.ADMIN_PASSWORD) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        const deleted = await Message.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: "Message not found" });
        }

        res.json({ success: true, deletedId: req.params.id });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete message" });
    }
});

module.exports = router;