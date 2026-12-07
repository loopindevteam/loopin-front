import { useWindowDimensions } from 'react-native';
import { resolveResponsiveColumns, type ResponsiveColumnsResult } from './responsiveColumns';

export type { ResponsiveColumnsResult };

export function useResponsiveColumns(): ResponsiveColumnsResult {
  const { width } = useWindowDimensions();
  return resolveResponsiveColumns(width);
}
