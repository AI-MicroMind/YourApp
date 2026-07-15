// Export markdown tables from a Report Bot / Chat response as a single .xlsx
// file. Pure client-side — no backend round-trip. Multi-table responses land
// as multiple sheets (Table 1, Table 2, …) in the same workbook.

import * as XLSX from 'xlsx';

// A line that starts and ends with a pipe — GFM table row candidate.
const TABLE_LINE_RE = /^\s*\|.*\|\s*$/;
// A separator line: pipes and dashes/colons only. Required between header + rows.
const SEPARATOR_LINE_RE = /^\s*\|[\s:|-]+\|\s*$/;

function parseRow(line) {
    const trimmed = line.trim();
    const stripped = trimmed
        .replace(/^\|/, '')
        .replace(/\|$/, '');
    return stripped.split('|').map(cell => cell.trim());
}

// Try to interpret a cell value as a number. Preserves strings for anything
// non-numeric (names, dates stored as text, etc.).
function coerceCell(value) {
    if (value === null || value === undefined || value === '') return '';
    const s = String(value).trim();
    // Allow grouped thousands: 1,234.56 → 1234.56
    const cleaned = s.replace(/,/g, '');
    if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
        const n = Number(cleaned);
        if (Number.isFinite(n)) return n;
    }
    return value;
}

export function parseMarkdownTables(text) {
    if (typeof text !== 'string' || !text) return [];
    const lines = text.split(/\r?\n/);
    const tables = [];
    let i = 0;
    while (i < lines.length) {
        if (
            TABLE_LINE_RE.test(lines[i]) &&
            i + 1 < lines.length &&
            SEPARATOR_LINE_RE.test(lines[i + 1])
        ) {
            const headers = parseRow(lines[i]);
            const rows = [];
            let j = i + 2;
            while (j < lines.length && TABLE_LINE_RE.test(lines[j]) && !SEPARATOR_LINE_RE.test(lines[j])) {
                rows.push(parseRow(lines[j]));
                j++;
            }
            if (rows.length > 0) {
                tables.push({ headers, rows });
            }
            i = j;
        } else {
            i++;
        }
    }
    return tables;
}

export function buildExcelFilename(question) {
    // Preserve Arabic + Latin characters, dashify everything else.
    const slug = (question || 'report')
        .toLowerCase()
        .replace(/[^a-z0-9؀-ۿ]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'report';
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    return `${slug}-${stamp}.xlsx`;
}

export function exportMarkdownToExcel(markdownText, question) {
    const tables = parseMarkdownTables(markdownText);
    if (tables.length === 0) return false;

    const wb = XLSX.utils.book_new();
    tables.forEach((table, idx) => {
        const aoa = [
            table.headers,
            ...table.rows.map(row => row.map(coerceCell)),
        ];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        const sheetName = tables.length === 1 ? 'Report' : `Table ${idx + 1}`;
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });

    XLSX.writeFile(wb, buildExcelFilename(question));
    return true;
}

// Utility for the UI — cheap check to decide whether to render the export button.
export function hasMarkdownTable(text) {
    return parseMarkdownTables(text).length > 0;
}
