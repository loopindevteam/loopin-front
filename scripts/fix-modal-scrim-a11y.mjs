import fs from 'fs';
import path from 'path';

const files = [
    'src/components/modals/CuponModalPaso1.tsx',
    'src/components/modals/CuponModalPaso2Promocion.tsx',
    'src/components/modals/CuponModalPaso2Puntos.tsx',
    'src/components/modals/CuponModalStep2Productos.tsx',
    'src/components/modals/CuponModalStep2PromocionTipo.tsx',
    'src/components/modals/CuponModalStep3Promocion.tsx',
    'src/components/modals/CuponModal.tsx',
    'src/components/modals/CanjeModalPaso1.tsx',
    'src/components/modals/CanjeModalPaso2.tsx',
    'src/components/modals/ConfirmacionCuponModal.tsx',
    'src/components/modals/ConfirmacionVentaModal.tsx',
    'src/components/modals/CodigoPromocionalModal.tsx',
    'src/components/modals/BirthdayGiftModal.tsx',
    'src/components/modals/ProductFormModal.tsx',
    'src/components/modals/UpdateEstadoCuponModal.tsx',
    'src/components/modals/VentaFormModal.tsx',
    'src/components/modals/HistorialTarjetaModal.tsx',
    'src/components/features/users/ClienteFormModal.tsx',
    'src/components/modals/ConfirmDialog.tsx',
    'src/components/landing/Modal.tsx',
];

function fix(content) {
    let next = content;

    // Quitar stopPropagation en paneles (el scrim ya no compite con el panel).
    next = next.replace(/\s+onClick=\{\(e\) => e\.stopPropagation\(\)\}/g, '');

    // Insertar scrim button tras abrir el contenedor fixed inset-0 que tenía onClick dismiss.
    next = next.replace(
        /(<div\s+className=\{`fixed inset-0[^`]*`\})\s+onClick=\{([^}]+)\}\s*>/g,
        `$1>\n            <button\n                type="button"\n                aria-label="Cerrar"\n                className="absolute inset-0 w-full h-full border-0 p-0 backdrop-blur-sm bg-black/60 cursor-default"\n                onClick={$2}\n            />`
    );

    // Variante: onClick={handleClose} en línea separada (ConfirmDialog, etc.)
    next = next.replace(
        /(<div\s+className=\{`fixed inset-0[^`]*`\})\s*\n\s*onClick=\{([^}]+)\}\s*\n\s*>/g,
        `$1>\n            <button\n                type="button"\n                aria-label="Cerrar"\n                className="absolute inset-0 w-full h-full border-0 p-0 backdrop-blur-sm bg-black/60 cursor-default"\n                onClick={$2}\n            />`
    );

    // Modal.tsx (modals): backdrop interno fixed inset-0
    next = next.replace(
        /(<div\s+className="fixed inset-0 bg-opacity-25 transition-opacity")\s+onClick=\{([^}]+)\}\s*\/>/g,
        `<button type="button" aria-label="Cerrar" className="fixed inset-0 w-full h-full border-0 p-0 bg-black/25 cursor-default" onClick={$2} />`
    );

    // landing Modal: outer wrapper with onClick handleClose
    next = next.replace(
        /(<div\s+className=\{`fixed inset-0 bg-\[rgba\(0,0,0,0\.3\)\][^`]*`\})\s+onClick=\{handleClose\}\s*>/g,
        `$1>\n        <button type="button" aria-label="Cerrar" className="absolute inset-0 w-full h-full border-0 p-0 bg-[rgba(0,0,0,0.3)] backdrop-blur-sm cursor-default" onClick={handleClose} />`
    );

    return next;
}

let changed = 0;
for (const rel of files) {
    const file = path.join(process.cwd(), rel);
    if (!fs.existsSync(file)) continue;
    const original = fs.readFileSync(file, 'utf8');
    const updated = fix(original);
    if (updated !== original) {
        fs.writeFileSync(file, updated);
        changed++;
        console.log('fixed', rel);
    }
}
console.log(`Updated ${changed} modal files`);
