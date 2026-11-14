import {
    capabilitiesForRole,
    hasCapability,
} from '@/lib/auth/capabilities';

describe('business role capabilities', () => {
    it('allows manager-only capabilities for encargado', () => {
        expect(hasCapability('encargado', 'manage_billing')).toBe(true);
        expect(hasCapability('encargado', 'manage_staff')).toBe(true);
        expect(hasCapability('encargado', 'manage_publication')).toBe(true);
    });

    it('limits operativo to daily operations and compliance', () => {
        expect(hasCapability('operativo', 'operate_business')).toBe(true);
        expect(hasCapability('operativo', 'view_compliance')).toBe(true);
        expect(hasCapability('operativo', 'manage_billing')).toBe(false);
        expect(hasCapability('operativo', 'manage_staff')).toBe(false);
    });

    it('limits admin to manual moderation and billing status refresh', () => {
        expect(capabilitiesForRole('admin')).toEqual([
            'moderate_publication',
            'refresh_billing_status',
        ]);
        expect(hasCapability('encargado', 'refresh_billing_status')).toBe(false);
    });
});
