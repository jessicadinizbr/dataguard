
const express = require('express');
const path = require('node:path');

const { validateData } = require('./validator');

const {
    saveAnalysis,
    getHistory,
    getStatistics
} = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(
    path.join(__dirname, '..', 'public')
));

// Server health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        application: 'DataGuard'
    });
});

// Manual data analysis
app.post('/api/analyze', (req, res) => {
    const records = req.body?.records;

    if (!Array.isArray(records) ||
        records.length === 0 ||
        records.length > 10000 ||
        !records.every(record =>
            record &&
            typeof record === 'object' &&
            !Array.isArray(record) &&
            [record.name, record.email].every(
                value => value == null ||
                    typeof value === 'string'
            )
        )) {
        return res.status(400).json({
            error: 'Provide a valid array of records.'
        });
    }

    const result = validateData(records);
    const id = saveAnalysis('Manual', result);

    res.status(201).json({ id, ...result });
});

// External REST API integration
app.post('/api/import', async (req, res) => {
    try {
        const response = await fetch(
            'https://jsonplaceholder.typicode.com/users',
            { signal: AbortSignal.timeout(10000) }
        );

        if (!response.ok) {
            throw new Error('External API unavailable');
        }

        const users = await response.json();

        const records = users.map(user => ({
            name: user.name,
            email: user.email
        }));

        const result = validateData(records);

        const id = saveAnalysis(
            'JSONPlaceholder API',
            result
        );

        res.status(201).json({ id, ...result });

    } catch (error) {
        console.error(error.message);

        res.status(502).json({
            error: 'Unable to import external data.'
        });
    }
});

// Analysis history
app.get('/api/history', (req, res) => {
    const history = getHistory().map(item => ({
        ...item,
        errors: JSON.parse(item.errors)
    }));

    res.json(history);
});

// Dashboard statistics
app.get('/api/statistics', (req, res) => {
    res.json(getStatistics());
});

// Start the server
app.listen(PORT, '127.0.0.1', () => {
    console.log('DataGuard is running!');
    console.log(`http://localhost:${PORT}`);
});

