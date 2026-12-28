const express = require("express");
const router = express.Router();

// GET song name
router.get("/search", async (req, res) => {
    const query = (req.query.q || "").trim();
    if (!query) return res.json([]);

    try {
        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=5`;
        const response = await fetch(url);
        const data = await response.json();

        const results = (data.results || []).map((track) => ({
            title: track.trackName,
            artist: track.artistName,
            cover: track.artworkUrl100,
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(track.artistName + " - " + track.trackName)}`,
            platform: "search",
        }))

        res.json(results);
    } catch (err) {
        console.error("Music search error:", err)
        res.status(500).json({ error: "Failed to search songs" });
    }
})

module.exports = router;