const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

async function getFreeModel(apiKey) {
    try {
        const response = await fetch(
            "https://openrouter.ai/api/v1/models",
            {
                headers: {
                    Authorization: `Bearer ${apiKey}`
                }
            }
        );
        if (!response.ok) {
            throw new Error(`Failed to fetch models: ${response.status}`);
        }
        const data = await response.json();
        return data.data
            .filter(model => model.id.includes(":free"))
            .map(model => model.id);
    } catch (e) {
        console.error("Error fetching OpenRouter models:", e.message);
        return [];
    }
}

async function generateResponse(prompt) {
    const models = await getFreeModel(OPENROUTER_API_KEY);

    if (models.length === 0) {
        return "All free AI models are currently busy. Try again later.";
    }

    for (const model of models) {
        try {
            console.log(`[PIPELINE] Trying model: ${model}`);
            const response = await fetch(
                "https://openrouter.ai/api/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        model,
                        messages: [
                            { role: "user", content: prompt }
                        ]
                    })
                }
            );

            if (response.ok) {
                const data = await response.json();
                console.log(`[SUCCESS] Generated response using ${model}`);
                return data.choices[0].message.content;
            } else {
                console.warn(`[WARNING] Model ${model} returned status ${response.status}`);
            }
        } catch (error) {
            console.warn(`[ERROR] Model ${model} failed locally: ${error.message}`);
            continue;
        }
    }

    return "All free AI models are currently busy. Try again later.";
}

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;

    if (!OPENROUTER_API_KEY) {
        return res.status(500).json({ error: 'OpenRouter API Key is missing. Please set OPENROUTER_API_KEY in the .env file.' });
    }

    try {
        const text = await generateResponse(message);
        return res.json({ response: text });
    } catch (error) {
        console.error('[CRITICAL] Fatal error during prompt execution:', error.message);
        res.status(500).json({ response: "Fatal Error: Unable to process request." });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
