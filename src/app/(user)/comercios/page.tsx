import { redirect } from 'next/navigation';

/** Mis comercios vive como filtro en /explorar?mine=1 */
export default function ComerciosPage() {
    redirect('/explorar?mine=1');
}
