require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message, endpointUrl, model } = req.body;
        const baseUrl = (endpointUrl || process.env.OPENAI_BASE_URL || 'https://dimness-provable-animator.ngrok-free.dev/v1').replace(/\/$/, '');
        const modelName = model || process.env.OPENAI_MODEL || 'deepseek-r1';
        const API_KEY = process.env.LLM_API_KEY;

        if (!API_KEY) {
            return res.status(500).json({ error: 'Server misconfigured: LLM_API_KEY is not set.' });
        }

        const response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({
                model: modelName,
                messages: [{ role: 'user', content: message }]
            })
        });

        const text = await response.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            return res.status(response.status).send(text);
        }

        if (!response.ok) {
            const errMsg = typeof data.error === 'string' ? data.error : JSON.stringify(data.error);
            return res.status(response.status).json({ error: errMsg || 'Request failed' });
        }

        res.json({ reply: data.choices?.[0]?.message?.content || '' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to reach the AI endpoint.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend bridge active on port ${PORT}`));