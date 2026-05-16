const express = require('express');
const { computeStats } = require('./stats');

// Inicializamos la variable app con el framework express
const app = express();

// Le decimos a app que lea el formato JSON, que lo convierta a un objeto js y que tenga como tamańo máximo 10mb
app.use(express.json({ limit: '10mb' }));

/**
 * POST /stats
 * Body: { Q: number[][], R: number[][] }
 * Response: estadísticas sobre Q y R
 */
app.post('/stats', (req, res) => {
    const { Q, R } = req.body;

    if (!Array.isArray(Q) || !Array.isArray(R)) {
        return res.status(400).json({ error: 'Se requieren Q y R como arrays de arrays' });
    }

    const stats = computeStats(Q, R);
    
    res.json(stats);
});

// Healthcheck
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Node API escuchando en :${PORT}`));