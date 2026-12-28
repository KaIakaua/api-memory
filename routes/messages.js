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


// URL Helper
function parseMusicLink(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== "https:") return null;
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

        if (host === "youtube.com" || host === "youtu.be" || host === "m.youtube.com" || host === "music.youtube.com") return "youtube";
        if (host === "soundcloud.com" || host === "on.soundcloud.com") return "soundcloud";
        if (host === "open.spotify.com") return "spotify";
        return null;
    } catch {
        return null;
    }
}

// POST a new message
router.post("/", async (req, res) => {
    try {
        const text = (req.body.text || "").trim();
        const site = req.body.site === "neocities" ? "neocities" : "github";
        const rawMusic = req.body.music;

        let music = undefined;

        if (rawMusic && rawMusic.url) {
            const url = String(rawMusic.url).trim();
            const platform = parseMusicLink(url);

            if (!platform) {
                return res.status(400).json({ error: "Only YouTube, SoundCloud, or Spotify links are allowed" });
            }

            music = {
                url,
                platform,
                title: rawMusic.title ? String(rawMusic.title).trim().slice(0, 150) : "",
                artist: rawMusic.artist ? String(rawMusic.artist).trim().slice(0, 150) : "",
                cover: rawMusic.cover && String(rawMusic.cover).startsWith("https://") ? String(rawMusic.cover).trim() : "",
            };
        }

        if (!text && !music) {
            return res.status(400).json({ error: "Write a message or attach a song" });
        }
        if (text.length > 500) {
            return res.status(400).json({ error: "Message text exceeds maximum length of 500 characters" });
        }

        const newMessage = await Message.create({ text, site, music });

        if (process.env.DISCORD_WEBHOOK_URL) {
            try {
                const userId = process.env.DISCORD_USER_ID;
                const ping = userId ? `<@${userId}> ` : "";
                const msgPart = text ? `"${text}"` : "";
                const musicPart = music
                    ? `\n🎵 **Song:** ${music.title ? `${music.artist} - ${music.title} ` : ""}${music.url}`
                    : "";

                await fetch(process.env.DISCORD_WEBHOOK_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content: `${ping}📬 **New Anon Message:** ${msgPart}${musicPart}` }),
                });
            } catch (err) {
                console.error("Discord webhook error:", err);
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