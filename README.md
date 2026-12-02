
# DataGuard

Data Quality & Automation Platform

## Application Preview

![DataGuard Dashboard](docs/dashboard.png)



## Overview

DataGuard is a full-stack web application designed to
automate data validation, identify inconsistencies,
monitor data quality and integrate external data sources.

The project was inspired by real-world challenges
involving manual data analysis and spreadsheet-based
business processes.

## Features

- Automated data validation
- Duplicate record detection
- Missing field detection
- Email format validation
- External REST API integration
- Interactive data quality dashboard
- Persistent analysis history
- SQL-based statistical queries
- Automated unit testing
- Continuous Integration with GitHub Actions

## Technology Stack

- JavaScript
- Node.js 24
- Express.js
- SQLite
- SQL
- HTML5
- CSS3
- REST APIs
- Git and GitHub
- Node.js Test Runner
- GitHub Actions

## Architecture

```text
Browser / Frontend
        |
        v
Express REST API
        |
        v
Data Validation Engine
        |
        v
SQLite Database
```

The application follows a modular architecture,
separating business logic, database operations,
API endpoints and user interface.

## Installation

Requirements:
- Node.js 24
- npm
- Git

Install dependencies:

```bash
npm ci
```

Start the application:

```bash
npm start
```

Open in your browser:

http://localhost:3000

## REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Server health check |
| POST | /api/analyze | Validate records |
| POST | /api/import | Import external data |
| GET | /api/history | Retrieve analysis history |
| GET | /api/statistics | Retrieve quality metrics |

## Software Testing

Run automated tests:

```bash
npm test
```

The test suite includes eight unit tests covering:

- Valid records
- Missing names
- Missing emails
- Invalid email formats
- Duplicate records
- Quality score calculation
- Empty datasets
- Multiple errors in a single record

## Data Privacy

The application stores analysis results and error
metadata instead of original personal records.

External integration uses JSONPlaceholder,
a public API providing fictional test data.

## Development Approach

This project was built using AI-assisted development
with ChatGPT, combining practical implementation,
incremental testing and technical learning.

## Roadmap

- CSV and Excel file import
- AI-powered data quality insights
- Custom validation rules
- Report export
- Authentication
- Cloud deployment
- Integration and end-to-end tests

## Project Status

Version 1.0 - Minimum Viable Product (MVP)

