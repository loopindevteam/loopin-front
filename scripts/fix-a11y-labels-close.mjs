/**
 * Añade aria-label="Cerrar" a botones de cierre con solo SVG (sin texto visible).
 */
import fs from 'fs';
import path from 'path';

function walk(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, acc);
        else if (/\.tsx$/.test(entry.name)) acc.push(full);
    }
    return acc;
}

const labelPairs = [
    ['<label className="text-xs font-medium text-[var(--black)]">\n                    Email\n                </label>\n                <Input', '<label htmlFor="login-email" className="text-xs font-medium text-[var(--black)]">\n                    Email\n                </label>\n                <Input\n                    id="login-email"'],
    ['<label className="text-xs font-medium text-[var(--black)]">\n                    Contraseña\n                </label>', '<label htmlFor="login-password" className="text-xs font-medium text-[var(--black)]">\n                    Contraseña\n                </label>'],
    ['name="password"\n                        type={showPassword', 'id="login-password"\n                        name="password"\n                        type={showPassword'],
    ['<label className="block text-sm font-semibold text-[var(--violet)] mb-2 text-left">\n                                        Nueva contraseña\n                                    </label>', '<label htmlFor="auth-new-password" className="block text-sm font-semibold text-[var(--violet)] mb-2 text-left">\n                                        Nueva contraseña\n                                    </label>'],
    ['name="newPassword"\n                                            type={showPassword', 'id="auth-new-password"\n                                            name="newPassword"\n                                            type={showPassword'],
];

let changed = 0;
for (const file of walk('src')) {
    let content = fs.readFileSync(file, 'utf8');
    let updated = content;

    // Close buttons: <button type="button" ... onClick={onClose}> without aria-label before >
    updated = updated.replace(
        /(<button type="button"\n(?:[^\n]*\n)*?\s+onClick=\{(?:onClose|handleClose)\}\n)(?![\s\S]*?aria-label)/g,
        (match) => {
            if (match.includes('aria-label')) return match;
            return match.replace(
                /(<button type="button"\n)/,
                '$1                        aria-label="Cerrar"\n'
            );
        }
    );

    for (const [from, to] of labelPairs) {
        if (updated.includes(from)) {
            updated = updated.replace(from, to);
        }
    }

    if (updated !== content) {
        fs.writeFileSync(file, updated);
        changed++;
        console.log('fixed', path.relative(process.cwd(), file));
    }
}

console.log(`Updated ${changed} files`);
