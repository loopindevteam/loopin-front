'use client';

import toast from 'react-hot-toast';
import { RefreshCw } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { useRefreshCompliance } from '@/hooks/business/useCompliance';
import { PLAN_LIMIT_ERROR_COPY } from '@/lib/business/plan';
import { ApiDomainError } from '@/types/api/domain-error';

interface ComplianceRefreshButtonProps {
    variant?: 'primary' | 'outline' | 'secondary';
    fullWidth?: boolean;
    className?: string;
}

export default function ComplianceRefreshButton({
    variant = 'outline',
    fullWidth = false,
    className = '',
}: ComplianceRefreshButtonProps) {
    const refreshMutation = useRefreshCompliance();

    const handleRefresh = async () => {
        try {
            await refreshMutation.mutateAsync();
            toast.success(PLAN_LIMIT_ERROR_COPY.refreshLimitsSuccess);
        } catch (error) {
            const message =
                error instanceof ApiDomainError
                    ? error.message
                    : PLAN_LIMIT_ERROR_COPY.refreshLimitsError;
            toast.error(message);
        }
    };

    return (
        <Button
            type="button"
            variant={variant}
            fullWidth={fullWidth}
            className={className}
            disabled={refreshMutation.isPending}
            onClick={() => void handleRefresh()}
        >
            <RefreshCw
                className={`mr-2 h-4 w-4 ${refreshMutation.isPending ? 'animate-spin' : ''}`}
            />
            {refreshMutation.isPending
                ? 'Actualizando…'
                : PLAN_LIMIT_ERROR_COPY.refreshLimits}
        </Button>
    );
}
