// india is utc+5:30 all year (no daylight saving) , so a fixed shift is enough
const istOffset = (5 * 60 + 30) * 60 * 1000;
const dayMs = 24 * 60 * 60 * 1000;

// the india day that `now` falls in , as utc instants : [start , start of the next day)
export function istDay(now: Date) {
    const ist = new Date(now.getTime() + istOffset);
    const start = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - istOffset);
    return {
        date: ist.toISOString().slice(0, 10),
        start,
        end: new Date(start.getTime() + dayMs),
    };
}
