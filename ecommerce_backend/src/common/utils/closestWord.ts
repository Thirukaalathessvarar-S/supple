// how many letters must change to turn one word into the other
function editDistance(a: string, b: string) {
    let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i++) {
        const current = [i];
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
        }
        previous = current;
    }
    return previous[b.length];
}

// the known word nearest to a typo , lipstik finds lipstick , null when nothing is close
export function closestWord(word: string, known: string[]) {
    const typed = word.toLowerCase();
    // short words allow one wrong letter , longer ones two
    const allowed = typed.length <= 4 ? 1 : 2;
    let best: string | null = null;
    let bestDistance = allowed + 1;
    for (const candidate of known) {
        if (Math.abs(candidate.length - typed.length) > allowed) {
            continue;
        }
        const distance = editDistance(typed, candidate);
        if (distance < bestDistance) {
            best = candidate;
            bestDistance = distance;
        }
    }
    return best;
}
