/** WhatsApp de soporte Loopin (E.164 sin +). */
export const LOOPIN_SUPPORT_WHATSAPP_E164 = '5493512100595';

/** Mensaje default para comercios (landing / web). */
export const LOOPIN_SUPPORT_WHATSAPP_DEFAULT_MESSAGE =
  'Quiero sumar Loopin App a mi comercio';

/** Mensaje default para clientes (app mobile). */
export const LOOPIN_SUPPORT_WHATSAPP_CLIENT_MESSAGE =
  'Hola, necesito soporte con Loopin App';

/**
 * URL de WhatsApp Web/API para abrir un chat con mensaje prearmado.
 */
export function buildWhatsAppUrl(
  message: string = LOOPIN_SUPPORT_WHATSAPP_DEFAULT_MESSAGE,
  phone: string = LOOPIN_SUPPORT_WHATSAPP_E164
): string {
  const cleanNumber = phone.replace(/\D/g, '');
  const text = message.trim();
  const encodedMessage = encodeURIComponent(text);
  return `https://api.whatsapp.com/send/?phone=${cleanNumber}&text=${encodedMessage}&type=phone_number&app_absent=0`;
}
