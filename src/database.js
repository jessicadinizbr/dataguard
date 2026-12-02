
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const db = new DatabaseSync(
    path.join(__dirname, '..', 'dataguard.db')
);

db.exec(`
    CREATE TABLE IF NOT EXISTS analyses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source TEXT NOT NULL,
        total_records INTEGER NOT NULL,
        valid_records INTEGER NOT NULL,
        invalid_records INTEGER NOT NULL,
        quality_score REAL NOT NULL,
        errors TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

function saveAnalysis(source, result) {
    const statement = db.prepare(`
        INSERT INTO analyses (
            source,
            total_records,
            valid_records,
            invalid_records,
            quality_score,
            errors
        ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    const saved = statement.run(
        source,
        result.totalRecords,
        result.validRecords,
        result.invalidRecords,
        result.qualityScore,
        JSON.stringify(result.errors)
    );

    return Number(saved.lastInsertRowid);
}

function getHistory() {
    return db.prepare(`
        SELECT * FROM analyses
        ORDER BY id DESC
    `).all();
}

function getStatistics() {
    return db.prepare(`
        SELECT
            COUNT(*) AS total_analyses,
            COALESCE(SUM(total_records), 0) AS processed_records,
            COALESCE(SUM(invalid_records), 0) AS invalid_records,
            COALESCE(ROUND(AVG(quality_score), 2), 0) AS average_quality
        FROM analyses
    `).get();
}

module.exports = {
    saveAnalysis,
    getHistory,
    getStatistics
};

