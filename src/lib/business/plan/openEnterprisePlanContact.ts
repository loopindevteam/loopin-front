/**
 * Contacto comercial para Plan Empresa (cotización a medida).
 * Mismo número que el WhatsApp de landing.
 */
const ENTERPRISE_WHATSAPP_PHONE = '5493512100595';
const ENTERPRISE_WHATSAPP_MESSAGE =
    'Hola, quiero cotizar el Plan Empresa de Loopin';

export function openEnterprisePlanContact(): void {
    if (typeof window === 'undefined') return;

    const phone = ENTERPRISE_WHATSAPP_PHONE.replace(/\D/g, '');
    const text = encodeURIComponent(ENTERPRISE_WHATSAPP_MESSAGE);
    const url = `https://api.whatsapp.com/send/?phone=${phone}&text=${text}&type=phone_number&app_absent=0`;
    window.open(url, '_blank', 'noopener,noreferrer');
}
