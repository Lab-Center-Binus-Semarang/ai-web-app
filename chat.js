export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { message, endpointUrl, model } = req.body;
        const baseUrl = (endpointUrl || process.env.OPENAI_BASE_URL || '').replace(/\/$/, '');
        const modelName = model || process.env.OPENAI_MODEL || 'deepseek-r1';
        const API_KEY = process.env.LLM_API_KEY;

        if (!API_KEY) {
            return res.status(500).json({ error: 'Server misconfigured: LLM_API_KEY is not set.' });
        }
        if (!baseUrl) {
            return res.status(400).json({ error: 'No endpoint URL provided.' });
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

        res.status(200).json({ reply: data.choices?.[0]?.message?.content || '' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to reach the AI endpoint.' });
    }
}