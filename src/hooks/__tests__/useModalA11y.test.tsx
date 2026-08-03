import { render, screen, fireEvent } from "@testing-library/react";
import { useModalA11y } from "../useModalA11y";

function TestModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { containerRef } = useModalA11y({ isOpen, onClose });

    return (
        <div>
            <button type="button">Abrir modal</button>
            {isOpen ? (
                <div ref={containerRef} role="dialog" aria-modal="true" tabIndex={-1}>
                    <button type="button">Primero</button>
                    <button type="button">Segundo</button>
                    <button type="button">Último</button>
                </div>
            ) : null}
        </div>
    );
}

describe("useModalA11y", () => {
    it("mueve el foco al primer elemento focoable al abrir", () => {
        render(<TestModal isOpen onClose={jest.fn()} />);
        expect(screen.getByText("Primero")).toHaveFocus();
    });

    it("llama a onClose con Escape", () => {
        const onClose = jest.fn();
        render(<TestModal isOpen onClose={onClose} />);
        fireEvent.keyDown(document, { key: "Escape" });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("no cierra con Escape cuando closeOnEscape es false", () => {
        function StrictModal({ onClose }: { onClose: () => void }) {
            const { containerRef } = useModalA11y({ isOpen: true, onClose, closeOnEscape: false });
            return (
                <div ref={containerRef} role="dialog" aria-modal="true" tabIndex={-1}>
                    <button type="button">Confirmar</button>
                </div>
            );
        }
        const onClose = jest.fn();
        render(<StrictModal onClose={onClose} />);
        fireEvent.keyDown(document, { key: "Escape" });
        expect(onClose).not.toHaveBeenCalled();
    });

    it("atrapa el foco: Tab desde el último vuelve al primero", () => {
        render(<TestModal isOpen onClose={jest.fn()} />);
        screen.getByText("Último").focus();
        fireEvent.keyDown(document, { key: "Tab" });
        expect(screen.getByText("Primero")).toHaveFocus();
    });

    it("atrapa el foco: Shift+Tab desde el primero vuelve al último", () => {
        render(<TestModal isOpen onClose={jest.fn()} />);
        screen.getByText("Primero").focus();
        fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
        expect(screen.getByText("Último")).toHaveFocus();
    });

    it("devuelve el foco al trigger al cerrar", () => {
        const { rerender } = render(<TestModal isOpen={false} onClose={jest.fn()} />);
        const trigger = screen.getByText("Abrir modal");
        trigger.focus();
        expect(trigger).toHaveFocus();

        rerender(<TestModal isOpen onClose={jest.fn()} />);
        expect(screen.getByText("Primero")).toHaveFocus();

        rerender(<TestModal isOpen={false} onClose={jest.fn()} />);
        expect(trigger).toHaveFocus();
    });
});
