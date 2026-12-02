
function validateData(records) {
    const errors = [];
    const emails = new Set();

    records.forEach((record, index) => {
        const email = String(record.email ?? "").trim().toLowerCase();

        if (!record.name || !record.name.trim()) {
            errors.push({
                row: index + 1,
                type: "missing_name"
            });
        }

        if (!email) {
            errors.push({
                row: index + 1,
                type: "missing_email"
            });
        } else {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errors.push({
                    row: index + 1,
                    type: "invalid_email"
                });
            }

            if (emails.has(email)) {
                errors.push({
                    row: index + 1,
                    type: "duplicate_email"
                });
            }

            emails.add(email);
        }
    });

    const invalidRecords = new Set(
        errors.map(error => error.row)
    ).size;

    return {
        totalRecords: records.length,
        validRecords: records.length - invalidRecords,
        invalidRecords,
        totalErrors: errors.length,
        qualityScore: records.length
            ? Number(((records.length - invalidRecords)
                / records.length * 100).toFixed(2))
            : 0,
        errors
    };
}

module.exports = { validateData };
