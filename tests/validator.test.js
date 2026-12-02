
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateData } = require('../src/validator');

test('Should accept valid records', () => {
    const result = validateData([
        { name: 'Ana', email: 'ana@example.com' },
        { name: 'Lucas', email: 'lucas@example.com' }
    ]);

    assert.equal(result.validRecords, 2);
    assert.equal(result.invalidRecords, 0);
    assert.equal(result.qualityScore, 100);
});

test('Should detect missing names', () => {
    const result = validateData([
        { name: '', email: 'ana@example.com' }
    ]);

    assert.equal(result.invalidRecords, 1);
    assert.equal(result.errors[0].type, 'missing_name');
});

test('Should detect missing emails', () => {
    const result = validateData([
        { name: 'Ana', email: '' }
    ]);

    assert.equal(result.errors[0].type, 'missing_email');
});

test('Should detect invalid email formats', () => {
    const result = validateData([
        { name: 'Ana', email: 'invalid-email' }
    ]);

    assert.equal(result.errors[0].type, 'invalid_email');
});

test('Should detect duplicate emails', () => {
    const result = validateData([
        { name: 'Ana', email: 'ana@example.com' },
        { name: 'Maria', email: ' ANA@example.com ' }
    ]);

    assert.equal(result.invalidRecords, 1);
    assert.equal(result.errors[0].type, 'duplicate_email');
});

test('Should calculate data quality correctly', () => {
    const result = validateData([
        { name: 'Ana', email: 'ana@example.com' },
        { name: 'Lucas', email: 'invalid' }
    ]);

    assert.equal(result.qualityScore, 50);
});

test('Should handle empty datasets', () => {
    const result = validateData([]);

    assert.equal(result.totalRecords, 0);
    assert.equal(result.qualityScore, 0);
    assert.equal(result.totalErrors, 0);
});

test('Should not count the same invalid record twice', () => {
    const result = validateData([
        { name: '', email: 'invalid' }
    ]);

    assert.equal(result.invalidRecords, 1);
    assert.equal(result.totalErrors, 2);
});

