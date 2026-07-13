import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
    title: 'Registro encargado | Loopin',
};

export default function EncargadoRegisterPage() {
    redirect('/register/encargado/step1');
}
