import fs from 'fs';
import path from 'path';

function walk(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, acc);
        else if (/\.(tsx|jsx)$/.test(entry.name)) acc.push(full);
    }
    return acc;
}

function addButtonTypes(content) {
    let result = '';
    let i = 0;

    while (i < content.length) {
        const btnIdx = content.indexOf('<button', i);
        if (btnIdx === -1) {
            result += content.slice(i);
            break;
        }

        result += content.slice(i, btnIdx);

        let j = btnIdx + 7;
        let inQuote = null;
        while (j < content.length) {
            const c = content[j];
            if (inQuote) {
                if (c === inQuote && content[j - 1] !== '\\') inQuote = null;
            } else if (c === '"' || c === "'") {
                inQuote = c;
            } else if (c === '>') {
                break;
            }
            j++;
        }

        const tag = content.slice(btnIdx, j + 1);
        if (/\btype\s*=/.test(tag)) {
            result += tag;
        } else {
            result += tag.replace(/^<button\b/, '<button type="button"');
        }

        i = j + 1;
    }

    return result;
}

let changed = 0;
for (const file of walk('src')) {
    const original = fs.readFileSync(file, 'utf8');
    const updated = addButtonTypes(original);
    if (updated !== original) {
        fs.writeFileSync(file, updated);
        changed++;
    }
}

console.log(`Updated ${changed} files`);
