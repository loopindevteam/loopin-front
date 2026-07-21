import type { ReactNode } from 'react';
import { ErrorState } from './ErrorState';

type AsyncSectionProps = {
  /** True only for initial load without cached data. */
  isLoading: boolean;
  isEmpty?: boolean;
  errorMessage?: string | null;
  skeleton: ReactNode;
  empty?: ReactNode;
  /** Custom error UI. If omitted and errorMessage is set, renders ErrorState. */
  error?: ReactNode;
  errorTitle?: string;
  errorActionLabel?: string;
  onErrorAction?: () => void | Promise<void>;
  children: ReactNode;
};

/**
 * Section-level async boundary: loading (skeleton) → error → empty → content.
 * Use with React Query: isLoading = isLoading && !data (never during background revalidate).
 */
export function AsyncSection({
  isLoading,
  isEmpty = false,
  errorMessage = null,
  skeleton,
  empty = null,
  error,
  errorTitle,
  errorActionLabel,
  onErrorAction,
  children,
}: AsyncSectionProps) {
  if (isLoading) {
    return <>{skeleton}</>;
  }

  if (errorMessage) {
    if (error) return <>{error}</>;
    return (
      <ErrorState
        title={errorTitle}
        message={errorMessage}
        actionLabel={errorActionLabel}
        onAction={onErrorAction}
      />
    );
  }

  if (isEmpty) {
    return <>{empty}</>;
  }

  return <>{children}</>;
}
