// Raw SQL / Prisma NUMERIC values often arrive as JS strings
// (e.g. "401298.171093011811447811447811447889"). The chart layer (SmartChart
// tooltip/tick) and the dashboard heuristics that decide which column is the
// X-axis vs. the data series both need to treat these string-numbers the same
// as native JS numbers — otherwise SUM() columns get mis-categorized and bars
// render against the wrong axis. Shared util so heuristic + display logic agree.

export function toFiniteNumber(v) {
    if (typeof v === 'number') {
        return Number.isFinite(v) ? v : null;
    }
    if (typeof v === 'string') {
        const cleaned = v.replace(/,/g, '').trim();
        if (cleaned === '' || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
        const n = parseFloat(cleaned);
        return Number.isFinite(n) ? n : null;
    }
    return null;
}

export function isNumericLike(v) {
    return toFiniteNumber(v) !== null;
}
