import fs from 'fs';
import path from 'path';

function walk(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, acc);
        else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(full);
    }
    return acc;
}

function migrateMotionImports(content) {
    if (!content.includes('framer-motion')) return content;

    let updated = content.replace(
        /import\s*\{([^}]+)\}\s*from\s*['"]framer-motion['"]/g,
        (match, imports) => {
            if (!/\bmotion\b/.test(imports)) return match;
            const nextImports = imports.replace(/\bmotion\b/g, 'm');
            return `import {${nextImports}} from "framer-motion"`;
        }
    );

    updated = updated.replace(/\bmotion\./g, 'm.');

    return updated;
}

let changed = 0;
for (const file of walk('src')) {
    if (file.includes('provider.tsx')) continue;
    const original = fs.readFileSync(file, 'utf8');
    const updated = migrateMotionImports(original);
    if (updated !== original) {
        fs.writeFileSync(file, updated);
        changed++;
        console.log(file);
    }
}

console.log(`Updated ${changed} files`);
