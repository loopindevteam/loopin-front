import type { Metadata } from 'next';
import { EncargadoRegisterStep2Container } from './EncargadoRegisterStep2Container';

export const metadata: Metadata = {
    title: 'Datos del encargado | Loopin',
};

export default function EncargadoRegisterStep2Page() {
    return <EncargadoRegisterStep2Container />;
}
