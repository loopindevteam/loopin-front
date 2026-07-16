import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  type PropsWithChildren,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { ConfirmModal, type ConfirmVariant } from '@/components/modals/ConfirmModal';
import { ResultModal } from '@/components/modals/ResultModal';
import type { ResultVariant } from '@/components/modals/resultPresets';
import { ToastHost } from '@/components/modals/ToastHost';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
  onConfirm: () => void | Promise<void>;
};

type ResultOptions = {
  variant?: ResultVariant;
  title: string;
  message: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

type ToastOptions = {
  message: string;
  variant?: 'success' | 'error' | 'info';
  durationMs?: number;
};

type OverlayState = {
  confirm: ConfirmOptions | null;
  confirmLoading: boolean;
  result: ResultOptions | null;
  toast: (ToastOptions & { id: number }) | null;
};

type OverlayAction =
  | { type: 'SHOW_CONFIRM'; payload: ConfirmOptions }
  | { type: 'SET_CONFIRM_LOADING'; payload: boolean }
  | { type: 'HIDE_CONFIRM' }
  | { type: 'SHOW_RESULT'; payload: ResultOptions }
  | { type: 'HIDE_RESULT' }
  | { type: 'SHOW_TOAST'; payload: ToastOptions & { id: number } }
  | { type: 'HIDE_TOAST' };

const initialState: OverlayState = {
  confirm: null,
  confirmLoading: false,
  result: null,
  toast: null,
};

function overlayReducer(state: OverlayState, action: OverlayAction): OverlayState {
  switch (action.type) {
    case 'SHOW_CONFIRM':
      return { ...state, confirm: action.payload, confirmLoading: false };
    case 'SET_CONFIRM_LOADING':
      return { ...state, confirmLoading: action.payload };
    case 'HIDE_CONFIRM':
      return { ...state, confirm: null, confirmLoading: false };
    case 'SHOW_RESULT':
      return { ...state, result: action.payload };
    case 'HIDE_RESULT':
      return { ...state, result: null };
    case 'SHOW_TOAST':
      return { ...state, toast: action.payload };
    case 'HIDE_TOAST':
      return { ...state, toast: null };
    default:
      return state;
  }
}

export type OverlayApi = {
  confirm: (options: ConfirmOptions) => void;
  result: (options: ResultOptions) => void;
  toast: (options: ToastOptions) => void;
};

const OverlayContext = createContext<OverlayApi | null>(null);

export function OverlayProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(overlayReducer, initialState);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastId = useRef(0);

  const hideConfirm = useCallback(() => dispatch({ type: 'HIDE_CONFIRM' }), []);
  const hideResult = useCallback(() => dispatch({ type: 'HIDE_RESULT' }), []);
  const hideToast = useCallback(() => dispatch({ type: 'HIDE_TOAST' }), []);

  const toast = useCallback(
    (options: ToastOptions) => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastId.current += 1;
      const id = toastId.current;
      dispatch({ type: 'SHOW_TOAST', payload: { ...options, id } });
      toastTimer.current = setTimeout(() => {
        dispatch({ type: 'HIDE_TOAST' });
        toastTimer.current = null;
      }, options.durationMs ?? 2200);
    },
    []
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    dispatch({ type: 'SHOW_CONFIRM', payload: options });
  }, []);

  const result = useCallback((options: ResultOptions) => {
    dispatch({ type: 'SHOW_RESULT', payload: options });
  }, []);

  const api = useMemo<OverlayApi>(() => ({ confirm, result, toast }), [confirm, result, toast]);

  async function handleConfirm() {
    if (!state.confirm) return;
    dispatch({ type: 'SET_CONFIRM_LOADING', payload: true });
    try {
      await state.confirm.onConfirm();
    } finally {
      hideConfirm();
    }
  }

  return (
    <OverlayContext.Provider value={api}>
      <View style={styles.root} pointerEvents="box-none">
        {children}
        <ConfirmModal
          visible={Boolean(state.confirm)}
          onClose={hideConfirm}
          title={state.confirm?.title ?? ''}
          message={state.confirm?.message ?? ''}
          confirmLabel={state.confirm?.confirmLabel}
          cancelLabel={state.confirm?.cancelLabel}
          variant={state.confirm?.variant}
          loading={state.confirmLoading}
          onConfirm={handleConfirm}
        />
        <ResultModal
          visible={Boolean(state.result)}
          onClose={hideResult}
          variant={state.result?.variant}
          title={state.result?.title ?? ''}
          message={state.result?.message ?? ''}
          primaryLabel={state.result?.primaryLabel}
          onPrimary={state.result?.onPrimary}
          secondaryLabel={state.result?.secondaryLabel}
          onSecondary={state.result?.onSecondary}
        />
        <ToastHost
          visible={Boolean(state.toast)}
          message={state.toast?.message ?? ''}
          variant={state.toast?.variant ?? 'info'}
          onHide={hideToast}
        />
      </View>
    </OverlayContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export function useOverlay(): OverlayApi {
  const ctx = useContext(OverlayContext);
  if (!ctx) {
    throw new Error('useOverlay must be used within OverlayProvider');
  }
  return ctx;
}
