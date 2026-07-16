export type ResultVariant = 'success' | 'error';

export type ResultPreset = {
  variant: ResultVariant;
  title: string;
  message: string;
  primaryLabel: string;
};

export const RESULT_PRESETS = {
  couponGenerated: {
    variant: 'success',
    title: '¡Felicitaciones!',
    message: 'Tu cupón se generó con éxito. Presentalo en el comercio para canjearlo.',
    primaryLabel: 'Ver cupones',
  },
  redemptionConfirmed: {
    variant: 'success',
    title: '¡Canje confirmado!',
    message: 'El encargado confirmó tu canje. ¡Disfrutá tu beneficio!',
    primaryLabel: 'Listo',
  },
  redemptionError: {
    variant: 'error',
    title: 'No se pudo canjear',
    message: 'Hubo un problema al confirmar el canje. Intentá de nuevo en unos minutos.',
    primaryLabel: 'Entendido',
  },
  genericError: {
    variant: 'error',
    title: 'Algo salió mal',
    message: 'No pudimos completar la acción. Intentá nuevamente.',
    primaryLabel: 'Entendido',
  },
} as const satisfies Record<string, ResultPreset>;
