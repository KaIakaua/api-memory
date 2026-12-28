const express = require("express");
const router = express.Router();
const ytSearch = require("yt-search");

// GET /api/music/search?q=song name
router.get("/search", async (req, res) => {
    const query = (req.query.q || "").trim();
    if (!query) return res.json([]);

    try {
        const hasMusicWord = /\b(song|music|audio|lyrics|remix|ost|cover|live|track)\b/i.test(query);
        const searchQuery = hasMusicWord ? query : `${query} song`;

        const search = await ytSearch(searchQuery);
        const results = search.videos
            .filter((v) => v.seconds > 20 && v.seconds <= 900)
            .slice(0, 5)
            .map((v) => ({
                title: v.title,
                artist: v.author.name,
                cover: v.thumbnail,
                url: v.url.replace(/^https?:\/\/youtube\.com/, "https://www.youtube.com"),
                platform: "youtube",
         }));

        res.json(results);
    } catch (err) {
        console.error("Music search error:", err);
        res.status(500).json({ error: "Failed to search songs" });
    }
});

module.exports = router;