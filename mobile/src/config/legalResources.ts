import {
  LOOPIN_SUPPORT_WHATSAPP_CLIENT_MESSAGE,
  buildWhatsAppUrl,
} from '@loopin/app-constants';

export type LegalResourceKey =
  | 'privacy'
  | 'terms'
  | 'accountDeletion'
  | 'support';

export type LegalResource = {
  key: LegalResourceKey;
  label: string;
  description: string;
  icon:
    | 'shield-checkmark-outline'
    | 'document-text-outline'
    | 'trash-outline'
    | 'logo-whatsapp';
  url: string | null;
};

function optionalPublicUrl(value: string | undefined): string | null {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

export function getLegalResources(): LegalResource[] {
  return [
    {
      key: 'privacy',
      label: 'Política de privacidad',
      description: 'Cómo usamos y protegemos tus datos.',
      icon: 'shield-checkmark-outline',
      url: optionalPublicUrl(process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL),
    },
    {
      key: 'terms',
      label: 'Términos y condiciones',
      description: 'Reglas de uso de Loopin.',
      icon: 'document-text-outline',
      url: optionalPublicUrl(process.env.EXPO_PUBLIC_TERMS_URL),
    },
    {
      key: 'accountDeletion',
      label: 'Eliminar cuenta',
      description: 'Información y solicitud de eliminación.',
      icon: 'trash-outline',
      url: optionalPublicUrl(process.env.EXPO_PUBLIC_ACCOUNT_DELETION_URL),
    },
    {
      key: 'support',
      label: 'Contactar soporte',
      description: 'Abrí una conversación con el equipo.',
      icon: 'logo-whatsapp',
      url: buildWhatsAppUrl(LOOPIN_SUPPORT_WHATSAPP_CLIENT_MESSAGE),
    },
  ];
}
