// reads csv text into rows of cells , a cell in "double quotes" may hold commas , new lines and "" for one quote
export function parseCsv(text: string) {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let isQuoted = false;
    const source = text.replace(/^\uFEFF/, '');      // excel adds a byte order mark at the start
    for (let index = 0; index < source.length; index++) {
        const char = source[index];
        if (isQuoted) {
            if (char === '"' && source[index + 1] === '"') {
                cell += '"';
                index++;
            }
            else if (char === '"') {
                isQuoted = false;
            }
            else {
                cell += char;
            }
        }
        else if (char === '"') {
            isQuoted = true;
        }
        else if (char === ',') {
            row.push(cell);
            cell = '';
        }
        else if (char === '\n' || char === '\r') {
            if (char === '\r' && source[index + 1] === '\n') {
                index++;
            }
            row.push(cell);
            rows.push(row);
            row = [];
            cell = '';
        }
        else {
            cell += char;
        }
    }
    row.push(cell);
    rows.push(row);
    // blank lines , like the one after the last row , are not products
    return rows.filter((cells) => cells.some((value) => value.trim() !== ''));
}
