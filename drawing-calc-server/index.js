const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const fetch = require("node-fetch");

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));

app.post("/api/solve", async (req, res) => {
    try {
        const { image } = req.body;
        if (!image) return res.status(400).json({ error: "No image provided" });

        const resp = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=" +
            process.env.GEMINI_API_KEY,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `You are given an image containing a handwritten math equation.
                                            - Always interpret "root(...)" as square root.
                                            - First, rewrite the recognized equation exactly as it appears.
                                            - Then, solve it and convert all roots and fractions into decimal values.
                                            - Round the numeric result to at most 6 decimal places.
                                            - Respond strictly in the format: [equation] = [answer]
                                            - Do not add any explanation or extra text.
                                            `,
                                },
                                {
                                    inline_data: {
                                        mime_type: "image/png",
                                        data: image.split(",")[1],
                                    },
                                },
                            ],
                        },
                    ],
                }),
            }
        );

        if (!resp.ok) {
            const errorText = await resp.text();
            return res.status(resp.status).send(errorText);
        }

        const data = await resp.json();
        const answer =
            data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "No answer";

        res.json({ recognized: "—", answer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
    console.log("Server running on http://localhost:" + PORT)
);
