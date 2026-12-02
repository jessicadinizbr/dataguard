
const $ = id => document.getElementById(id);

const sampleData = [
    { name: "Ana", email: "ana@example.com" },
    { name: "Lucas", email: "lucas@example.com" },
    { name: "Maria", email: "invalid-email" },
    { name: "", email: "john@example.com" },
    { name: "Julia", email: "ana@example.com" },
    { name: "Pedro", email: "" }
];

const errorLabels = {
    missing_name: "Missing name",
    missing_email: "Missing email",
    invalid_email: "Invalid email format",
    duplicate_email: "Duplicate email"
};

async function request(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Request failed");
    }

    return data;
}

async function checkHealth() {
    try {
        await request("/api/health");
        $("status").textContent = "● System online";
        $("status").style.color = "#2dd4bf";
    } catch {
        $("status").textContent = "● System offline";
        $("status").style.color = "#fb7185";
    }
}

async function loadStatistics() {
    const data = await request("/api/statistics");

    $("totalAnalyses").textContent = data.total_analyses;
    $("processedRecords").textContent = data.processed_records;
    $("invalidRecords").textContent = data.invalid_records;
    $("averageQuality").textContent = data.average_quality + "%";

    const total = data.processed_records;
    const invalid = data.invalid_records;
    const valid = total - invalid;

    const percentage = total
        ? (valid / total) * 100
        : 0;

    $("validCount").textContent = valid;
    $("invalidCount").textContent = invalid;
    $("chartValue").textContent = percentage.toFixed(1) + "%";

    $("chart").style.background = total
        ? `conic-gradient(
            #2dd4bf 0% ${percentage}%,
            #fb7185 ${percentage}% 100%
        )`
        : "#334155";
}

function showResult(result) {
    $("resultSummary").textContent =
        `${result.totalRecords} records analyzed | ` +
        `${result.invalidRecords} invalid | ` +
        `${result.qualityScore}% quality`;

    const list = $("errorList");
    list.replaceChildren();

    if (result.errors.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No inconsistencies found.";
        item.style.color = "#2dd4bf";
        list.appendChild(item);
        return;
    }

    result.errors.forEach(error => {
        const item = document.createElement("li");

        item.textContent =
            `Record ${error.row}: ` +
            (errorLabels[error.type] || error.type);

        list.appendChild(item);
    });
}

async function loadHistory() {
    const history = await request("/api/history");
    const tbody = $("historyBody");

    tbody.replaceChildren();

    history.forEach(item => {
        const row = document.createElement("tr");

        const values = [
            item.id,
            item.source,
            item.total_records,
            item.invalid_records,
            item.quality_score + "%",
            item.created_at
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const cell = document.createElement("td");
        const button = document.createElement("button");

        button.textContent = "View";
        button.className = "secondary";

        button.addEventListener("click", () => {
            showResult({
                totalRecords: item.total_records,
                invalidRecords: item.invalid_records,
                qualityScore: item.quality_score,
                errors: item.errors
            });

            $("resultSummary").scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });

        cell.appendChild(button);
        row.appendChild(cell);
        tbody.appendChild(row);
    });
}

function notify(message, error = false) {
    $("message").textContent = message;
    $("message").style.color = error
        ? "#fb7185"
        : "#2dd4bf";
}

async function refreshDashboard() {
    await Promise.all([
        loadStatistics(),
        loadHistory()
    ]);
}

async function runOperation(operation) {
    $("importButton").disabled = true;
    $("analyzeButton").disabled = true;

    notify("Processing data...");

    try {
        const result = await operation();

        showResult(result);

        notify("Analysis saved successfully!");

        try {
            await refreshDashboard();
        } catch {
            notify("Analysis saved, but dashboard refresh failed.", true);
        }

    } catch (error) {
        notify(error.message, true);

    } finally {
        $("importButton").disabled = false;
        $("analyzeButton").disabled = false;
    }
}

$("importButton").addEventListener("click", () => {
    runOperation(() => request("/api/import", {
        method: "POST"
    }));
});

$("sampleButton").addEventListener("click", () => {
    $("inputData").value =
        JSON.stringify(sampleData, null, 2);
});

$("analyzeButton").addEventListener("click", () => {
    runOperation(async () => {
        let records;

        try {
            records = JSON.parse($("inputData").value);
        } catch {
            throw new Error("Invalid JSON format.");
        }

        return request("/api/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ records })
        });
    });
});

checkHealth();

refreshDashboard().catch(error => {
    notify(error.message, true);
});
