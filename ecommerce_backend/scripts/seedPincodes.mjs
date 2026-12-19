// loads the india post pin code directory (a csv from data.gov.in) into the pincodes collection
// run : npm run seed:pincodes                    reads data/pincodes.csv
//       npm run seed:pincodes -- some/file.csv   reads another file
//       npm run seed:pincodes -- --dry           only reads the file and prints the counts , the database is not touched
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import mongoose from 'mongoose';
import { PincodeSchema } from '../dist/pincode/schema/pincode.schema.js';

const args = process.argv.slice(2);
const isDry = args.includes('--dry');
const file = args.find((arg) => !arg.startsWith('--')) ?? 'data/pincodes.csv';
const batchSize = 1000;

// one csv line to its cells , a cell in quotes may hold commas and "" for a quote
function splitLine(line) {
    const cells = [];
    let cell = '';
    let isQuoted = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (isQuoted) {
            if (char === '"' && line[i + 1] === '"') {
                cell += '"';
                i++;
            } else if (char === '"') {
                isQuoted = false;
            } else {
                cell += char;
            }
        } else if (char === '"') {
            isQuoted = true;
        } else if (char === ',') {
            cells.push(cell);
            cell = '';
        } else {
            cell += char;
        }
    }
    cells.push(cell);
    return cells;
}

// CHENNAI -> Chennai , TAMIL NADU -> Tamil Nadu , JAMMU AND KASHMIR -> Jammu and Kashmir , the app's state names
function titleCase(text) {
    return text
        .trim()
        .toLowerCase()
        .replace(/^the /, '')
        .replace(/(^|[\s(-])([a-z])/g, (_, before, letter) => before + letter.toUpperCase())
        .replace(/ And /g, ' and ');
}

// the files name their columns a little differently , so a column is found by any of its known names
function columnOf(header, names) {
    return header.findIndex((cell) => names.includes(cell.trim().toLowerCase()));
}

async function readPincodes() {
    // one row per post office , so a pin code repeats , the first row of each is kept
    const found = new Map();
    let rows = 0;
    let skipped = 0;
    let columns = null;

    const lines = createInterface({ input: createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity });
    for await (const line of lines) {
        const text = line.replace(/^\uFEFF/, '');
        if (text.trim() === '') {
            continue;
        }
        const cells = splitLine(text);
        if (!columns) {
            columns = {
                pincode: columnOf(cells, ['pincode', 'pin code', 'pin']),
                district: columnOf(cells, ['district', 'districtname', 'district name']),
                state: columnOf(cells, ['state', 'statename', 'state name']),
            };
            if (Object.values(columns).includes(-1)) {
                throw new Error(`the header needs a pincode , a district and a state column , found : ${cells.join(' | ')}`);
            }
            continue;
        }
        rows++;
        const pincode = (cells[columns.pincode] ?? '').trim();
        const district = titleCase(cells[columns.district] ?? '');
        const state = titleCase(cells[columns.state] ?? '');
        // the same rule the address form has , and a row with no district or state is no use
        if (!/^[1-9]\d{5}$/.test(pincode) || district === '' || state === '' || district === 'Na' || state === 'Na') {
            skipped++;
            continue;
        }
        if (!found.has(pincode)) {
            found.set(pincode, { pincode, district, state });
        }
    }
    return { found, rows, skipped };
}

async function main() {
    const { found, rows, skipped } = await readPincodes();
    console.log(`${file} : ${rows} rows read , ${skipped} skipped , ${found.size} distinct pin codes`);
    if (isDry) {
        console.log('dry run , nothing was saved');
        return;
    }

    // the same .env the app reads
    try {
        process.loadEnvFile('.env');
    } catch {
        // the variables may already be set
    }
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not set');
    }
    await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME ?? 'ecommerce' });
    const Pincode = mongoose.model('Pincode', PincodeSchema);
    await Pincode.syncIndexes();

    // an upsert , so running it again updates the rows and never doubles them
    const all = [...found.values()];
    for (let start = 0; start < all.length; start += batchSize) {
        const batch = all.slice(start, start + batchSize);
        await Pincode.bulkWrite(batch.map((item) => ({ updateOne: { filter: { pincode: item.pincode }, update: { $set: item }, upsert: true } })));
        console.log(`saved ${Math.min(start + batchSize, all.length)} of ${all.length}`);
    }
    console.log(`done , ${await Pincode.countDocuments()} pin codes in the collection`);
}

try {
    await main();
} catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
