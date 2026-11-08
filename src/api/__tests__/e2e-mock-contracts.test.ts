import fixtures from '../../../e2e/mock-api-fixtures.json';
import { parseAuthUserProfile } from '@/types/auth';
import { billingPlansResponseSchema, subscriptionResponseSchema } from '@/types/domain/billing';
import {
    businessContextResponseSchema,
    roleValidationResponseSchema,
    rubrosResponseSchema,
    sidebarCountsResponseSchema,
} from '@/types/domain/business';
import { complianceResponseSchema } from '@/types/domain/compliance';
import { homeFeedResponseSchema } from '@/types/domain/home-feed';
import { publicationRequestsResponseSchema } from '@/types/domain/publication';
import { terminosEstadoResponseSchema } from '@/types/domain/terminos';

/**
 * Las respuestas de la API simulada de los E2E (e2e/mock-api.mjs) tienen que pasar los
 * mismos contratos que el código que las lee. Si un schema cambia y el mock no, este
 * test falla antes de que el E2E pase por la razón equivocada.
 */

type Fixtures = Record<string, unknown>;
const mockResponses = fixtures as Fixtures;

/** Rutas con schema zod: se validan contra el consumidor real. */
const SCHEMA_VALIDATORS: Record<string, (body: unknown) => void> = {
    'GET /usuarios/ver_perfil': (body) => {
        // Lo lee /api/auth/session (`parseAuthUserProfile`), no `businessUserProfileResponseSchema`.
        expect(parseAuthUserProfile(body)).toBeDefined();
    },
    'GET /usuarios/validate_encargado': (body) => {
        roleValidationResponseSchema.parse(body);
    },
    'GET /usuarios/terminos/estado': (body) => {
        terminosEstadoResponseSchema.parse(body);
    },
    'GET /encargado_sucursal': (body) => {
        businessContextResponseSchema.parse(body);
    },
    'GET /encargado_sucursal/sucursal': (body) => {
        // `fetchHasSucursal` (lib/auth/encargadoSetup.ts) solo mira un suc_id válido.
        const sucId = (body as { sucursal?: { suc_id?: unknown } }).sucursal?.suc_id;
        expect(typeof sucId === 'number' && sucId > 0).toBe(true);
    },
    'GET /encargado_sucursal/sidebar_counts': (body) => {
        sidebarCountsResponseSchema.parse(body);
    },
    'POST /sucursal/compliance': (body) => {
        complianceResponseSchema.parse(body);
    },
    'GET /mercadopago/planes': (body) => {
        billingPlansResponseSchema.parse(body);
    },
    'GET /mercadopago/suscripciones/actual': (body) => {
        subscriptionResponseSchema.parse(body);
    },
    'GET /solicitud_publicacion': (body) => {
        publicationRequestsResponseSchema.parse(body);
    },
    'GET /cliente/home/feed': (body) => {
        homeFeedResponseSchema.parse(body);
    },
    'GET /rubros': (body) => {
        rubrosResponseSchema.parse(body);
    },
};

/**
 * Rutas sin schema zod (se leen con `serverFetch<T>` o `api.get<T>`): se comprueba el
 * campo que lee el consumidor.
 */
const READ_FIELDS: Record<string, string> = {
    'GET /sucursales': 'sucursales',
    'GET /cliente/sucursales': 'sucursales',
    'GET /productos/negocio_sucursal': 'productos',
    'GET /historial_canjes': 'historial_canjes',
    'GET /historial_canjes/promocion': 'historial_canjes',
    'GET /tarjetas/1': 'tarjetas',
    'GET /codigos_clientes/1': 'cupones',
    'GET /codigos_promocion/cumple': 'cupones_cumpleanos',
    'GET /categorias_productos': 'categorias_productos',
    'GET /tipos_productos': 'tipo_productos',
    'GET /dashboard/monto_generado': 'monto_generado',
    'GET /dashboard/monto_recurrentes': 'monto_recurrentes',
    'GET /dashboard/tasa_retencion': 'tasa_retencion',
    'GET /dashboard/frecuencia_compra': 'frecuencia_compra_dias',
    'GET /dashboard/tasa_canje': 'tasa_canje',
    'GET /dashboard/top_clientes': 'top_clientes',
    'GET /dashboard/distribucion_visitas': 'distribucion_visitas',
};

describe('E2E mock API contracts', () => {
    it('clasifica cada ruta del mock en schema o campo leído', () => {
        const unclassified = Object.keys(mockResponses).filter(
            (route) => !(route in SCHEMA_VALIDATORS) && !(route in READ_FIELDS)
        );
        expect(unclassified).toEqual([]);
    });

    it('no valida rutas que el mock ya no tiene', () => {
        const stale = [...Object.keys(SCHEMA_VALIDATORS), ...Object.keys(READ_FIELDS)].filter(
            (route) => !(route in mockResponses)
        );
        expect(stale).toEqual([]);
    });

    it.each(Object.keys(SCHEMA_VALIDATORS))('%s cumple el schema del consumidor', (route) => {
        SCHEMA_VALIDATORS[route](mockResponses[route]);
    });

    it.each(Object.entries(READ_FIELDS))('%s trae el campo %s', (route, field) => {
        expect(mockResponses[route]).toHaveProperty(field);
    });
});
