// the search text is matched as plain text , so a+(b can't break the $regex
export function escapeRegex(text: string) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
