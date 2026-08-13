import { EyeOff } from "lucide-react";
import { CredentialCardFace, CredentialCardFaceToggle } from "./CredentialCardFace";

interface FrenteCardProps {
    clientNombre: string;
    dni: string;
    tarjeta_nro: string;
    fechaAlta: string;
    onToggle: () => void;
    isVisible: boolean;
    isFlipping: boolean;
    puntos?: number;
}

export function FrenteCard({ onToggle, isVisible, isFlipping, clientNombre, dni, tarjeta_nro, fechaAlta, puntos }: FrenteCardProps) {
    return (
        <CredentialCardFace
            isVisible={isVisible}
            hiddenRotation="-180deg"
            className="py-4 px-8 flex flex-col gap-4 items-start justify-center"
        >
            <div className="flex w-full items-center justify-between">
                <div className="flex flex-col items-start justify-center">
                    <p className="text-xl font-semibold text-white">{clientNombre}</p>
                    <p className="text-md text-white/70">{dni}</p>
                </div>
                <CredentialCardFaceToggle
                    onToggle={onToggle}
                    isFlipping={isFlipping}
                    label="Ver historial de la tarjeta"
                >
                    <EyeOff className="text-white/60" />
                </CredentialCardFaceToggle>
            </div>

            <div className="flex flex-col items-start w-full">
                <h3 className="text-5xl font-bold text-white mb-2">{tarjeta_nro}</h3>
                <div className="flex items-center gap-1 text-white/80">
                    <span className="text-lg font-medium">{puntos}</span>
                    <p className="text-sm">{puntos === 1 ? "punto" : "puntos"}</p>
                </div>
            </div>

            <div className="flex flex-col items-end justify-center w-full">
                <p className="text-md font-semibold text-white/80">Fecha de alta</p>
                <p className="text-sm text-white">{fechaAlta}</p>
            </div>
        </CredentialCardFace>
    );
}
