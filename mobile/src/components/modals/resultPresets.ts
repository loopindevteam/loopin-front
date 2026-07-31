export type ResultVariant = 'success' | 'error';

export type ResultPreset = {
  variant: ResultVariant;
  title: string;
  message: string;
  primaryLabel: string;
};

/** Optional animated highlight shown in ResultModal (e.g. points gained). */
export type ResultMetric = {
  value: number;
  prefix?: string;
  suffix?: string;
  label?: string;
};

export const RESULT_PRESETS = {
  couponGenerated: {
    variant: 'success',
    title: '¡Enhorabuena!',
    message: 'Cupón generado con éxito. Presentalo en el comercio para canjearlo.',
    primaryLabel: 'Ver cupones',
  },
  pointsAdded: {
    variant: 'success',
    title: '¡Enhorabuena!',
    message: 'Has sumado puntos en tu credencial.',
    primaryLabel: 'Canjear',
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

export type PointsAddedResultInput = {
  assignedPoints: number;
  branchName: string;
};

/** Builds the reusable success payload after redeeming a points code. */
export function buildPointsAddedResult(input: PointsAddedResultInput) {
  const pointsLabel = `${input.assignedPoints.toLocaleString('es-AR')} pts`;
  const branchName = input.branchName.trim() || 'tu comercio';

  return {
    ...RESULT_PRESETS.pointsAdded,
    message: `Has sumado ${pointsLabel} en ${branchName}.`,
    metric: {
      value: input.assignedPoints,
      suffix: ' pts',
    } satisfies ResultMetric,
    secondaryLabel: 'Listo',
  };
}
