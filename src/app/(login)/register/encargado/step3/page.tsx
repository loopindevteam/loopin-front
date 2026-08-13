import type { Metadata } from 'next';
import { EncargadoRegisterStep3Container } from './EncargadoRegisterStep3Container';

export const metadata: Metadata = {
    title: 'Datos del negocio | Loopin',
};

export default function EncargadoRegisterStep3Page() {
    return <EncargadoRegisterStep3Container />;
}
