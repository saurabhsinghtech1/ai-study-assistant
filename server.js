

require("dotenv").config();

const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 3000;

// Gemini AI connection
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(express.json());
app.use(express.static("public"));

// AI Question API
app.post("/ask", async (req, res) => {
    try {
        const question = req.body.question;
        const subject = req.body.subject || "General";

        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "Please enter a question"
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `You are an expert AI Study Assistant.

Selected Subject: ${subject}

Rules:
1. Answer ONLY according to the selected subject.
2. If Python is selected, explain using Python concepts.
3. If Java is selected, explain using Java concepts.
4. Do not explain unrelated subjects.
5. Use simple English.
6. Give a short definition and a relevant example.
7. Use headings and bullet points where useful.


Student Question: ${question}`
        });

        res.json({
            answer: response.text
        });

    } catch (error) {
        console.error("AI Error:", error);

        res.status(500).json({
            error: "AI response failed. Please try again."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
