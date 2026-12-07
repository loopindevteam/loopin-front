const ENCARGADO_REGISTER_PATH = '/register/encargado/step1';

function optionalPublicUrl(value: string | undefined): string | null {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

/** Web URL for encargado / commerce registration (opens in browser from the cliente app). */
export function getEncargadoRegisterUrl(): string | null {
  const explicit = optionalPublicUrl(process.env.EXPO_PUBLIC_ENCARGADO_REGISTER_URL);
  if (explicit) return explicit;

  const webAppBase = optionalPublicUrl(process.env.EXPO_PUBLIC_WEB_APP_URL);
  if (!webAppBase) return null;

  return `${webAppBase.replace(/\/$/, '')}${ENCARGADO_REGISTER_PATH}`;
}
