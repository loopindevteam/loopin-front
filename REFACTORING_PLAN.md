# 🔧 Plan de Refactoring - Loopin Frontend

> **Objetivo**: Dejar el codebase 10/10 en rendimiento, legibilidad y estructura.
> **Enfoque**: Iterativo, prioridad alta → media, verificación después de cada bloque.
>
> **Seguimiento de implementación:** [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md) (estado real vs. este plan).
>
> **Post-refactor (RSC, auth httpOnly, URL sync):** migración cerrada en [docs/SERVER_MIGRATION.md](./docs/SERVER_MIGRATION.md) — Fases 0–7. No forma parte de las fases numeradas de este plan, pero es parte del estado actual del repo.

---

## 📊 Resumen Ejecutivo

| Categoría | Críticos | Altos | Medios | Totales |
|-----------|----------|-------|--------|---------|
| Seguridad | 5 | 2 | 2 | 9 |
| Optimización | 3 | 5 | 4 | 12 |
| Legibilidad | 2 | 4 | 6 | 12 |
| Estructura | 1 | 3 | 5 | 9 |
| Best Practices | 2 | 4 | 8 | 14 |
| **TOTAL** | **13** | **18** | **25** | **56** |

---

## 🚨 PRIORIDAD 0: CRÍTICOS (Bloquean producción)

### 0.1 Conflictos de Merge Sin Resolver

**Descripción**: Múltiples archivos tienen conflictos de merge (`<<<<<<< Updated upstream`, `=======`, `>>>>>>> Stashed changes`) que rompen el código.

**Archivos afectados**:
- `src/context/AuthContext.tsx` - líneas 1-4, 74-78, 140-145, 169-178, 225-231, 281-316, 346-358, 376-384, 433-477, 521-580, 605-615, 568-578
- `src/utils/authCookies.ts` - líneas 23-32, 57-66, 79-83, 95-99, 109-127
- `src/utils/logger.ts` - líneas 23-32, 57-66, 79-99, 109-127
- `next.config.ts` - líneas 2-3, 76, 108-112, 121-130, 141-145
- `src/app/onboarding/page.tsx` - líneas 265-272 (seleccionado por usuario)

**Solución**:
1. Revisar cada archivo manualmente
2. Elegir version "Updated upstream" o "Stashed changes" según corresponda
3. Eliminar marcadores de conflicto completely
4. Verificar que el código compila: `npm run build`

**Criterio de éxito**: `npm run build` sin errores + conflictos eliminados de todo el proyecto.

---

### 0.2 Credenciales en storage inseguro

**Descripción**: El ApiClient usa `localStorage.getItem("token")` como fallback (líneas 75-78, 85-88 en `src/api/api.ts`), lo cual es vulnerable a XSS.

**Archivo**: `src/api/api.ts`

**Líneas problemáticas**:
```typescript
// Línea 75-78
const storedToken = localStorage.getItem("token");
if (storedToken) {
    return storedToken;
}

// Línea 85-88 (en catch)
const storedToken = localStorage.getItem("token");
if (storedToken) {
    return storedToken;
}
```

**Solución**:
1. Eliminar completamente el fallback de localStorage
2. Solo usar Firebase Auth para obtener tokens
3. Si no hay usuario de Firebase, devolver `null` y dejar que el interceptor maneje el 401

**Código correcto**:
```typescript
private async getAuthToken(): Promise<string | null> {
    try {
        await auth.authStateReady();
        const user = auth.currentUser;
        if (user) {
            return await user.getIdToken();
        }
        return null; // ✅ No fallback a localStorage
    } catch (error) {
        logger.error('Error obteniendo token:', error);
        return null;
    }
}
```

**Criterio de éxito**: LocalStorage removido del ApiClient, solo Firebase Auth.

---

### 0.3 Logging de datos sensibles

**Descripción**: El archivo `authCookies.ts` hace `console.log` de tokens y datos de autenticación.

**Archivo**: `src/utils/authCookies.ts`

**Líneas problemáticas**:
- Línea 24-31: logging de token al guardar
- Línea 60-66: logging al leer
- Línea 82: logging al limpiar
- Línea 118-124: debug de sessionStorage

**Solución**:
1. Reemplazar todos los `console.log` por el logger unificado
2. Eliminar los logs de debug que exponen datos sensibles
3. Mantener solo logs de error有意义

**Código correcto**:
```typescript
export const authCookies = {
    setAuthData(data: AuthCookieData) {
        try {
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('auth_token', data.token);
                if (data.role) sessionStorage.setItem('auth_role', data.role);
                if (data.profile) sessionStorage.setItem('auth_profile', JSON.stringify(data.profile));
                if (data.userEmail) sessionStorage.setItem('auth_userEmail', data.userEmail);
                if (data.isGoogleUser) sessionStorage.setItem('auth_is_google', 'true');
                // ✅ Sin logs de token
            }
        } catch (error) {
            logger.error('Error guardando en sessionStorage:', error);
        }
    },
    // ... resto sin logs innecesarios
};
```

**Criterio de éxito**: Cero logs de tokens en authCookies.ts.

---

### 0.4 CSP Incompleta

**Descripción**: La Content Security Policy solo cubre imágenes, no scripts.

**Archivo**: `next.config.ts`

**Línea problemática**: 98
```typescript
contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
```

**Problema**: El inline script de Google Analytics (layout.tsx) viola esta CSP.

**Solución options**:

**Opción A (Recomendada) - CSP completa**:
```typescript
contentSecurityPolicy: {
    'default-src': "'self'",
    'script-src': "'self' 'unsafe-inline' https://www.googletagmanager.com",
    'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com",
    'img-src': "'self' data: https:",
    'font-src': "'self' https://fonts.gstatic.com",
    'connect-src': "'self' https://*.firebaseio.com https://*.googleapis.com",
},
```

**Opción B - Quitar CSP de imágenes**:
```typescript
// Si no quieres complicarte con CSP, solo remove la línea 98
// y deja los headers de seguridad existentes
```

**Criterio de éxito**: CSP funcional sin romper Google Analytics.

---

### 0.5 Google Analytics Inline Script

**Descripción**: Script inyectado sin nonce ni integrity, bypass de CSP.

**Archivo**: `src/app/layout.tsx`

**Líneas 120-131**:
```typescript
<Script
    src="https://www.googletagmanager.com/gtag/js?id=G-8E1LVW7W6M"
    strategy="afterInteractive"
/>
<Script id="google-analytics" strategy="afterInteractive">
    {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-8E1LVW7W6M');
    `}
</Script>
```

**Solución (Opción A - CSP correcta)**:
1. Agregar nonce al script inline
2. O usar el componente oficial `@next/third-parties` si existe

**Implementación con nonce**:
```typescript
// En el root layout, necesitas pasar el nonce desde el server
// Esto requiere modificar el layout para que sea server component
// y pasar el nonce desde middleware

// Alternativa simple - permitir inline scripts específicos:
contentSecurityPolicy: {
    'script-src': "'self' 'unsafe-inline' https://www.googletagmanager.com",
    // ...
}
```

**Criterio de éxito**: Google Analytics sigue funcionando + CSP no bloquea scripts necesarios.

---

## 🔴 PRIORIDAD 1: SEGURIDAD (Alto)

### 1.1 Tipificar datos de autenticación

**Descripción**: El AuthContext usa `any` para el perfil de usuario.

**Archivos**:
- `src/context/AuthContext.tsx` - línea 32: `userProfile: any`
- `src/utils/authCookies.ts` - línea 6: `profile?: any`

**Solución**:

1. Crear tipo dedicado en `src/types/auth.ts`:
```typescript
// src/types/auth.ts
export interface UserProfile {
    id?: number;
    nombre?: string;
    apellido?: string;
    email?: string;
    dni?: string;
    telefono?: string;
    rol?: 'cliente' | 'encargado';
    puntos?: number;
    // Agregar según la respuesta real de la API
}

export interface AuthCookieData {
    token: string;
    role?: 'cliente' | 'encargado';
    profile?: UserProfile;
    isGoogleUser?: boolean;
    userEmail?: string;
}
```

2. Reemplazar `any` en los archivos:
```typescript
// AuthContext.tsx
userProfile: UserProfile | null;

// authCookies.ts  
profile?: UserProfile;
```

**Criterio de éxito**: Cero `any` en tipos de autenticación.

---

### 1.2 Validar token en cliente antes de requests

**Descripción**: No hay validación proactiva del token antes de hacer requests.

**Archivo**: `src/api/api.ts`

**Solución**:
Agregar método de validación de sesión:
```typescript
async validateSession(): Promise<boolean> {
    try {
        const token = await this.getAuthToken();
        if (!token) return false;
        
        // Verificar que el token no esté próximo a expirar
        //Firebase tokens duran 1 hora, verificar tiempo restante
        const user = auth.currentUser;
        if (!user) return false;
        
        const tokenResult = await user.getIdTokenResult();
        const expirationTime = new Date(tokenResult.expirationTime).getTime();
        const now = Date.now();
        
        // Si quedan menos de 5 minutos, no es válido
        return (expirationTime - now) > 5 * 60 * 1000;
    } catch {
        return false;
    }
}
```

**Criterio de éxito**: Método implementado y usado en interceptores.

---

## 🟡 PRIORIDAD 2: OPTIMIZACIÓN (Rendimiento)

### 2.1 Eliminar dependencias de animación redundantes

**Descripción**: El proyecto tiene simultáneamente `framer-motion`, `gsap`, y `@react-spring/web`. Solo se necesita una.

**Archivo**: `package.json`

**Líneas**: 17, 26, 27, 28

**Dependencias actuales**:
```json
"@react-spring/web": "^10.0.1",
"framer-motion": "^11.18.2",
"gsap": "^3.14.2",
```

**Análisis de uso**:
- `framer-motion`: Más común en React moderno, mejor integración con Next.js
- `gsap`: Para animaciones complejas de scroll, timelines
- `@react-spring`: Para физических animaciones, physics-based

**Solución (Recomendada)**:
1. Mantener **framer-motion** como animación principal (más común, mejor documentación)
2. Eliminar `gsap` y `@react-spring/web`
3. Refactorizar los componentes que usen gsap/react-spring a framer-motion

**Comandos**:
```bash
npm uninstall @react-spring/web gsap
```

**Archivos a refactorizar** (si usan las libs removidas):
- Buscar: `import .* from 'gsap'`
- Buscar: `import .* from '@react-spring/web'`
- Convertir a framer-motion equivalent

**Criterio de éxito**: Build exitoso + dependencias reducidas de 3 a 1.

---

### 2.2 Lazy Loading de rutas

**Descripción**: Las rutas no usan lazy loading para chunks pesados.

**Archivos**: Todos los layouts en `src/app/*/layout.tsx`

**Solución**:

Crear componente de lazy loading:
```typescript
// src/components/ui/LazyRoute.tsx
import dynamic from 'next/dynamic';

export const LazyRoute = ({
    component,
    fallback = <div className="animate-pulse bg-gray-200 h-40 rounded-lg" />
}: {
    component: () => Promise<any>;
    fallback?: React.ReactNode;
}) => {
    const Component = dynamic(component, {
        loading: () => fallback,
        ssr: false // Para componentes que solo funcionan en cliente
    });
    return <Component />;
};
```

Aplicar a rutas con componentes pesados:
```typescript
// src/app/(user)/layout.tsx
import dynamic from 'next/dynamic';

const MenuBottom = dynamic(() => import('@/components/MenuBottom'), {
    ssr: false,
    loading: () => <div className="h-16" />
});

const NotificacionCenter = dynamic(() => import('@/components/NotificacionCenter'), {
    ssr: false
});
```

**Rutas a optimizar**:
- `(user)` - MenuBottom, NotificacionCenter
- `(encargado)` - Layout con sidebar
- Componentes de dashboard
- Landing page con animaciones

**Criterio de éxito**: Reduce initial bundle size.

---

### 2.3 React.memo en componentes de lista

**Descripción**: Los cards de productos/clientes no usan memoización, causando re-renders innecesarios.

**Archivos**:
- `src/components/ProductoCard.tsx`
- `src/components/CuponCard.tsx`
- `src/components/ClienteFormModal.tsx` (si es usado en listas)

**Solución**:

```typescript
// src/components/ProductoCard.tsx
import React, { memo } from 'react';

export const ProductoCard: React.FC<ProductoCardProps> = memo(({
    producto,
    onSelect,
    isSelected = false,
    className = ''
}) => {
    // ... componente existente
});

// Agregar al final:
ProductoCard.displayName = 'ProductoCard';
```

Repetir para:
- `CuponCard.tsx`
- `CardRest.tsx`
- `PerfilItemCard.tsx`
- Cualquier componente que se renderice en map()

**Criterio de éxito**: menos re-renders en listas.

---

### 2.4 Optimizar React Query

**Descripción**: Configuración actual es correcta, pero hay queries sin staleTime personalizado.

**Archivo**: `src/app/provider.tsx`

**Mejora adicional**:
```typescript
const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            retry: 2,
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            // ✅ NUEVO: Para queries que cambian frecuentemente
        },
    },
}));
```

**Queries específicas a optimizar** (en cada lugar donde se usa useQuery):
```typescript
// Queries frecuentes - short staleTime
useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => dashboardService.getMetrics(),
    staleTime: 30 * 1000, // 30 segundos
    refetchInterval: 60 * 1000, // Refetch cada minuto
});

// Queries de solo lectura - long staleTime
useQuery({
    queryKey: ['productos'],
    queryFn: () => productoService.getAll(),
    staleTime: 15 * 60 * 1000, // 15 minutos
});
```

**Criterio de éxito**: Queries con staleTime específico implementados.

---

### 2.5 Optimizar imágenes Next/Image

**Descripción**: Imagenes sin sizes attribute, causando carga de imágenes demasiado grandes.

**Archivos**:
- `src/components/ProductoCard.tsx` - líneas 47-55
- `src/components/CuponCard.tsx`
- `src/components/ClienteFormModal.tsx`

**Solución**:
```typescript
// ProductoCard.tsx - mejora
<Image
    src={producto.pro_url_foto}
    alt={producto.pro_nom}
    className="w-full h-full object-cover"
    width={120}
    height={120}
    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    placeholder="blur"
    blurDataURL="data:image/png;base64,..." // Optional
/>
```

**Agregar a todos los componentes con Next/Image**:
- ✅ `sizes` attribute
- ✅ `priority` para above-the-fold
- ✅ `loading="lazy"` (default) para below-fold

**Criterio de éxito**: Todas las imágenes con sizes definidos.

---

## 🟢 PRIORIDAD 3: LEGIBILIDAD Y LIMPIEZA

### 3.1 Estandarizar logging

**Descripción**: 56 occurrences de `console.log/error/warn` dispersas vs usar el logger unificado.

**Archivos con console.log problemáticos** (fuera de logger):
- `src/utils/authCookies.ts` - 9 occurrences
- `src/services/canje.service.ts` - 2 occurrences
- `src/components/modules/CuponTable.tsx` - 4 occurrences
- `src/api/usuariosFetch.ts` - 6 occurrences
- Y ~35 más en otros archivos

**Solución**:

1. **Crear utility de logging con configuración mejorada**:
```typescript
// src/utils/logger.ts
type LogLevel = 'log' | 'warn' | 'error' | 'info' | 'debug';

interface LoggerOptions {
    prefix?: string;
    category?: 'auth' | 'api' | 'ui' | 'state' | 'performance';
}

class Logger {
    private isDev = process.env.NODE_ENV === 'development';
    private prefix = '[Loopin]';

    private formatMessage(level: LogLevel, message: string, options?: LoggerOptions): string {
        const timestamp = new Date().toISOString();
        const category = options?.category ? `[${options.category.toUpperCase()}]` : '';
        return `${timestamp} ${this.prefix} ${category} ${message}`;
    }

    log(message: string, data?: any, options?: LoggerOptions) {
        if (this.isDev) console.log(this.formatMessage('log', message, options), data);
    }

    warn(message: string, data?: any, options?: LoggerOptions) {
        if (this.isDev) console.warn(this.formatMessage('warn', message, options), data);
    }

    error(message: string, data?: any, options?: LoggerOptions) {
        if (this.isDev) console.error(this.formatMessage('error', message, options), data);
        // En producción, aquí podrías enviar a un servicio de monitoreo
    }

    info(message: string, data?: any, options?: LoggerOptions) {
        if (this.isDev) console.info(this.formatMessage('info', message, options), data);
    }

    debug(message: string, data?: any, options?: LoggerOptions) {
        if (this.isDev) console.debug(this.formatMessage('debug', message, options), data);
    }
}

export const logger = new Logger();
```

2. **Reemplazar todos los console.* por logger**:
```typescript
// Antes
console.error("Error al crear usuario:", error);
console.log("Token guardado");

// Después
logger.error("Error al crear usuario", error, { category: 'api' });
logger.log("Token guardado", undefined, { category: 'auth' });
```

**Lista completa de archivos a refactorizar**:
```
src/utils/authCookies.ts (9)
src/services/canje.service.ts (2)
src/hooks/useSucursaEncargado.ts (1)
src/hooks/usePullToRefresh.ts (1)
src/hooks/useCodigosPromocionPorNegocioSucursal.ts (2)
src/hooks/useCodigoGenerado.ts (2)
src/hooks/useAnimatedLogo.ts (1)
src/data/utils.ts (1)
src/components/ui/LoadingScreen.tsx (1)
src/components/modules/CuponTable.tsx (4)
src/components/modules/CanjeTable.tsx (1)
src/components/modals/templates/BodyAgregarRestaurante.tsx (1)
src/components/modals/product-form/useProductFormModal.ts (1)
src/components/modals/UpdateEstadoCuponModal.tsx (1)
src/components/modals/CuponModalStep3Promocion.tsx (1)
src/components/modals/CuponModalPaso2Puntos.tsx (1)
src/components/modals/CuponModalPaso2Promocion.tsx (1)
src/components/modals/CanjeModalPaso2.tsx (1)
src/components/modals/CanjeModalPaso1.tsx (1)
src/components/landing/hooks/useWhp.ts (1)
src/components/FilterCategory.tsx (1)
src/components/ConfiguracionLogoCard.tsx (1)
src/api/usuariosFetch.ts (6)
src/stores/useTarjetasStore.ts (1)
src/api/tarjetasFetch.ts (2)
```

**Criterio de éxito**: 0 console.* en modo desarrollo fuera del logger.

---

### 3.2 Tipificar TODOS los `any`

**Descripción**: Múltiples `any` en el codebase reducen type safety.

**Archivos y ubicaciones**:

1. **`src/types/auth.ts`** (crear):
```typescript
// Ya definido en sección 1.1
```

2. **En componentes**:
- Buscar: `any` en funciones y variables
- Reemplazar con tipos específicos

**Búsqueda de any restantes**:
```bash
# En terminal
grep -r ": any" --include="*.ts" --include="*.tsx" src/
```

**Reemplazo común**:
```typescript
// Antes
const data: any = response;

// Después
interface ApiResponse<T> {
    data: T;
    message?: string;
}
const data: ApiResponse<Producto[]> = response;

// Antes
function handleEvent(event: any) { }

// Después
function handleEvent(event: React.MouseEvent<HTMLButtonElement>) { }
```

**Criterio de éxito**: 0 `any` en el codebase (excepto libraries externas que lo requieran).

---

### 3.3 Eliminar código muerto

**Descripción**: Comentarios de código, código comentado, console.log de debug.

**Búsqueda de patrones**:
```bash
# Código muerto típico
grep -r "console.log" src/ | grep -v "logger"
grep -r "// TODO" src/
grep -r "// FIXME" src/
grep -r "console.log(.*debug" src/
grep -r "// console." src/
```

**Archivos con código muerto típico**:
- `src/app/(user)/perfil/page.tsx` - línea 79 tiene `// console.log(usuario);` commented
- Varios otros con comentarios de debug

**Solución**:
1. Eliminar todos los `// console.log` comentarios
2. Eliminar bloques de código comentado (más de 3 líneas)
3. Crear lista de TODOs en este documento

**Criterio de éxito**: Código limpio sin comentarios de debug.

---

## 🔵 PRIORIDAD 4: ESTRUCTURA DE CARPETAS

### 4.1 Reorganizar componentes

**Descripción**: Estructura actual tiene mezcla de componentes sueltos y subcarpetas.

**Estructura actual problemática**:
```
src/components/
├── Product.tsx (suelto)
├── ProductColumns.tsx (suelto)
├── Filters.tsx (suelto)
├── ...50+ archivos sueltos...
├── ui/ (inputs, buttons, etc)
├── modals/
├── table/
├── dashboard/
├── landing/
├── login/
└── layouts/
```

**Estructura objetivo**:
```
src/components/
├── ui/                          # Componentes atómicos
│   ├── buttons/
│   ├── inputs/
│   ├── display/                 # Cards, badges, etc
│   └── feedback/               # Toasts, loaders, etc
├── features/                    # Componentes de dominio
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── products/
│   │   ├── ProductCard.tsx
│   │   ├── ProductList.tsx
│   │   └── ProductFilters.tsx
│   ├── coupons/
│   ├── sales/
│   └── users/
├── layouts/                     # Layouts existentes
├── shared/                      # Componentes compartilhados
│   ├── Table/
│   └── Modal/
└── landing/                     # Landing page única
```

**Pasos**:
1. Crear carpetas `features/` y mover componentes relacionados
2. Agrupar por dominio, no por tipo técnico
3. Mantener solo `ui/` para componentes genéricos

**Mapeo de movimiento**:
```
src/components/
├── features/
│   ├── auth/
│   │   ├── LoginPageView.tsx (de login/)
│   │   ├── LoginPageContainer.tsx (de login/)
│   │   └── RegisterForm.tsx (nuevo, consolidar steps)
│   ├── products/
│   │   ├── ProductoCard.tsx (raíz → aquí)
│   │   ├── ProductColumns.tsx (raíz → aquí)
│   │   └── ProductsContainer.tsx (raíz → aquí)
│   ├── coupons/
│   │   ├── CuponCard.tsx (raíz → aquí)
│   │   ├── CuponColumns.tsx (raíz → aquí)
│   │   └── CuponPuntosComponent.tsx (raíz → aquí)
│   ├── sales/
│   │   ├── VentaTable.tsx (de modules/)
│   │   ├── VentaColumns.tsx (raíz → aquí)
│   │   └── ...
│   ├── users/
│   │   ├── ClienteFormModal.tsx (raíz → aquí)
│   │   ├── ClienTable.tsx (raíz → aquí)
│   │   └── ClientColumns.tsx (raíz → aquí)
│   ├── dashboard/
│   │   ├── DashboardHeroMetrics.tsx (de dashboard/)
│   │   ├── DashboardTopClientes.tsx (de dashboard/)
│   │   └── ...
│   └── canje/
│       ├── CanjeTable.tsx (de modules/)
│       └── CanjeColumn.tsx (raíz → aquí)
```

**No mover**:
- `ui/` - quedarse como está
- `layouts/` - quedarse como está
- `landing/` - puede quedarse o moverse a features/marketing

**Criterio de éxito**: Estructura por dominio funcional.

---

### 4.2 Consolidar hooks

**Descripción**: Hooks dispersos en múltiples ubicaciones.

**Ubicaciones actuales**:
- `src/hooks/` - raíz
- `src/app/(login)/register/step1/hooks/` - dentro de página
- `src/app/(login)/register/step2/hooks/` - dentro de página

**Solución**:
Mover todos los hooks a `src/hooks/`:

```
src/hooks/
├── useAuth.ts               # De AuthContext (extraer)
├── useRegister.ts           # De register/step1/hooks y step2/hooks
├── useLogin.ts              # De components/login/
├── useProducts.ts          # De servicios
├── useCoupons.ts            # De servicios
└── index.ts                 # Barrel export
```

**Pasos**:
1. Extraer lógica de AuthContext a hooks separados
2. Consolidar lógica de register en un hook unificado
3. Mover hooks de páginas a src/hooks/

**Criterio de éxito**: Todos los hooks en una sola ubicación.

---

### 4.3 Reorganizar servicios

**Descripción**: Servicios en `src/services/` y `src/api/`.

**Estado actual**:
```
src/
├── api/
│   ├── api.ts
│   ├── usuariosFetch.ts
│   ├── restaurantesFetch.ts
│   └── ...
└── services/
    ├── venta.service.ts
    ├── producto.service.ts
    └── ...
```

**Problema**: Duplicación de lógica entre api y services.

**Solución - Unificar**:
```
src/
├── api/
│   ├── client.ts            # ApiClient base (renombrar api.ts)
│   ├── endpoints/           # Endpoints específicos
│   │   ├── usuarios.ts
│   │   ├── productos.ts
│   │   ├── restaurantes.ts
│   │   └── ...
│   └── index.ts            # Export barrel
└── services/               # ELIMINAR - mover a api/endpoints
```

**Migración paso a paso**:
1. Mover cada service a api/endpoints/
2. Mantener ApiClient como base
3. Eliminar carpeta services/

**Criterio de éxito**: Una sola ubicación para lógica de API.

---

### 4.4 Tipos centralizados

**Descripción**: Types dispersos en múltiples ubicaciones.

**Estado actual**:
```
src/types/
├── producto.ts
├── venta.ts
├── clienteCompleto.ts
└── ...
```

También hay tipos en:
- Dentro de componentes
- En servicios
- En contextos

**Solución**:
Mantener `src/types/` como fuente única:
```
src/types/
├── index.ts                 # Barrel export
├── domain/                  # Tipos de dominio
│   ├── producto.ts
│   ├── venta.ts
│   ├── usuario.ts
│   ├── coupon.ts
│   ├── canje.ts
│   └── sucursal.ts
├── api/                     # Tipos de respuesta de API
│   ├── responses.ts
│   └── requests.ts
├── ui/                      # Tipos de componentes UI
│   └── components.ts
└── auth.ts                  # Tipos de autenticación
```

**Agregar a index.ts**:
```typescript
export * from './domain';
export * from './api';
export * from './auth';
```

**Criterio de éxito**: Todo tipo importado desde src/types.

---

## 🟣 PRIORIDAD 5: BEST PRACTICES

### 5.1 Componente AuthContext разде拆分 (Dividir)

**Descripción**: AuthContext tiene 695 líneas, violando SRP.

**Archivo**: `src/context/AuthContext.tsx`

**Solución**: Dividir en múltiples hooks:

```
src/hooks/
├── useAuth.ts              # Hook principal - mantiene contexto
├── useAuthState.ts         # Estado de autenticación (del store)
├── useAuthLogin.ts         # Métodos de login
├── useAuthLogout.ts        # Método de logout
├── useAuthOnboarding.ts    # Lógica de onboarding
└── useAuthFirebase.ts      # Integración con Firebase
```

**Implementación detallada**:

**1. Extraer useAuthFirebase** (líneas 142-262):
```typescript
// src/hooks/useAuthFirebase.ts
import { useCallback } from 'react';
import { auth } from '@/auth/firebase';
import { User } from 'firebase/auth';
import { logger } from '@/utils/logger';

export const useAuthFirebase = () => {
    const processFirebaseUser = useCallback(async (firebaseUser: User) => {
        // ... lógica de validación de usuario
    }, []);

    return { processFirebaseUser };
};
```

**2. Extraer useAuthLogin**:
```typescript
// src/hooks/useAuthLogin.ts
import { useCallback } from 'react';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/auth/firebase';
import { logger } from '@/utils/logger';

export const useAuthLogin = () => {
    const loginWithEmail = useCallback(async (email: string, password: string) => {
        // ... lógica de login con email
    }, []);

    const loginWithGoogle = useCallback(async () => {
        // ... lógica de login con Google
    }, []);

    return { loginWithEmail, loginWithGoogle };
};
```

**3. Refactorizar AuthContext para usar hooks**:
```typescript
// src/context/AuthContext.tsx -simplificado
"use client";
import { createContext, useContext } from "react";
import { useAuthState } from '@/hooks/useAuthState';
import { useAuthLogin } from '@/hooks/useAuthLogin';
import { useAuthLogout } from '@/hooks/useAuthLogout';
import { useAuthOnboarding } from '@/hooks/useAuthOnboarding';

export const AuthProvider = ({ children }) => {
    const { state, isLoading, user, token, role } = useAuthState();
    const { login, loginWithGoogle } = useAuthLogin();
    const { logout } = useAuthLogout();
    const { completeOnboarding } = useAuthOnboarding();

    // ... resto reducido
};

export const useAuth = () => { /* ... */ };
```

**Criterio de éxito**: AuthContext < 200 líneas.

---

### 5.2 useCallback y useMemo sistemáticos

**Descripción**: Muchos callbacks y cálculos sin memoización.

**Regla general**:
- `useCallback`: Funciones pasadas como props a componentes hijos
- `useMemo`: Cálculos costosos, objetos/arrays en props

**Aplicar a componentes grandes**:

**1. DataTable** (`src/components/table/DataTable.tsx`):
```typescript
const columns = useMemo(() => createColumns(), [createColumns]);
const data = useMemo(() => processData(rawData), [rawData]);
const pageNumbers = useMemo(() => 
    Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages]
);
```

**2. ProductoTable** (`src/components/modules/ProductoTable.tsx`):
```typescript
const handleEdit = useCallback((product: Product) => {
    setSelectedProducto(product);
    setIsFormModalOpen(true);
}, []);

const handleDelete = useCallback((product: Product) => {
    setSelectedProducto(product);
    setIsDeleteDialogOpen(true);
}, []);
```

**3. CuponTable** (`src/components/modules/CuponTable.tsx`):
```typescript
const filteredCupones = useMemo(() => {
    if (!searchTerm) return cupones;
    return cupones.filter(c => 
        c.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );
}, [cupones, searchTerm]);

const sortedCupones = useMemo(() => {
    return [...filteredCupones].sort((a, b) => {
        if (!sorting.length) return 0;
        const { id, desc } = sorting[0];
        // ... lógica
    });
}, [filteredCupones, sorting]);
```

**Encontrar otros casos**:
```bash
grep -r "const .* = () =>" --include="*.tsx" src/components/modules/
grep -r "const .* = use" --include="*.tsx" src/components/
```

**Criterio de éxito**: Todas las funciones en componentes de lista con useCallback/useMemo.

---

### 5.3 Errores tratados correctamente

**Descripción**: Varios catch vacíos o sin acción.

**Archivos problemáticos**:
- `src/context/AuthContext.tsx` - línea 248: `catch { }`
- Otros en servicios y hooks

**Solución**:
```typescript
// Antes
try {
    await signOut(auth);
} catch { }

// Después  
try {
    await signOut(auth);
} catch (error) {
    logger.error('Error en signOut', error, { category: 'auth' });
    // No throw - el logout ya se está procesando
}
```

**Regla**: Nunca catch vacío. Siempre logger.error o acción específica.

**Auditoría**:
```bash
grep -r "catch {" --include="*.ts" --include="*.tsx" src/
```

**Criterio de éxito**: 0 catch vacíos.

---

### 5.4 Componentes funcionales puros

**Descripción**: Algunos componentes hacen demasiado (fetching + rendering).

**Regla**: Componente solo renderiza, hook hace lógica.

**Ejemplo de refactor**:

**Antes** (componente con lógica):
```typescript
// src/components/Filters.tsx
export default function Filters() {
    const [filters, setFilters] = useState([]);
    const { data, isLoading } = useQuery(...); // ❌ Lógica de fetch
    
    const handleChange = (filter) => { /* ... */ };
    
    return (
        // ... JSX con lógica
    );
}
```

**Después** (separación):
```typescript
// hooks/useProductFilters.ts
export const useProductFilters = () => {
    const { data, isLoading } = useQuery(...);
    const [filters, setFilters] = useState([]);
    // ...
    return { filters, setFilters, data, isLoading };
};

// components/Filters.tsx
export default function Filters() {
    const { filters, setFilters, data, isLoading } = useProductFilters();
    
    return (
        // ... JSX puro
    );
}
```

**Aplicar a**:
- Filters.tsx
- FilterCategory.tsx
- ProductosContainer.tsx
- Cualquier componente > 100 líneas con useQuery

**Criterio de éxito**: Componentes con < 50% lógica de negocio.

---

### 5.5 Next.js App Router patterns

**Descripción**: Mejorar uso de patrones de Next.js.

**Items a implementar**:

**1. Server Components donde sea posible**:
```typescript
// productos/page.tsx - Server Component por defecto
import { getProducts } from '@/api/endpoints/productos';

// No "use client" aquí si no es necesario
export default async function ProductsPage() {
    const products = await getProducts(); // Fetch directo en server
    
    return <ProductList products={products} />;
}
```

**2. Server Actions para mutations**:
```typescript
// actions/create-product.ts
'use server'

export async function createProduct(formData: FormData) {
    'use server'
    // Validar
    // Llamar API
    // Revalidate path
    revalidatePath('/res/productos');
}
```

**3. Metadata dinámica**:
```typescript
// app/(user)/productos/[id]/page.tsx
export async function generateMetadata({ params }) {
    const product = await getProduct(params.id);
    return {
        title: `${product.name} | Loopin`,
        description: product.description
    };
}
```

**4. Suspense para loading states**:
```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react';

export default function DashboardPage() {
    return (
        <Suspense fallback={<DashboardSkeleton />}>
            <DashboardContent />
        </Suspense>
    );
}
```

**Aplicar gradualmente** - empezar por páginas más estáticas.

**Criterio de éxito**: Server Components donde no hay interacción del usuario.

---

## 📋 CHECKLIST DE IMPLEMENTACIÓN

### Fase 0: Críticos (Semana 1)

- [x] **0.1** Resolver conflictos de merge en todos los archivos
- [x] **0.2** Eliminar localStorage fallback del ApiClient
- [x] **0.3** Limpiar logs de tokens en authCookies.ts
- [x] **0.4** Implementar CSP completa o simplificar
- [x] **0.5** Fix Google Analytics script

### Fase 1: Seguridad (Semana 2)

- [x] **1.1** Crear tipos en src/types/auth.ts
- [x] **1.2** Tipificar AuthContext y authCookies
- [x] **1.3** Implementar validateSession en ApiClient

### Fase 2: Optimización (Semana 3)

- [x] **2.1** Eliminar react-spring; GSAP aislado en chunk dinámico de `/` (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **2.2** Implementar lazy loading en rutas (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **2.3** Agregar React.memo a cards de listas
- [x] **2.4** Optimizar staleTime de queries (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **2.5** Agregar sizes a todas las imágenes (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))

### Fase 3: Legibilidad (Semana 4)

- [x] **3.1** Crear logger mejorado con categorías (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **3.2** Reemplazar todos console.* por logger (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **3.3** Tipificar todos los any restantes (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **3.4** Eliminar código muerto y comentarios (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))

### Fase 4: Estructura (Semana 5)

- [x] **4.1** Reorganizar componentes en features/ (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **4.2** Mover todos los hooks a src/hooks/ (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **4.3** Unificar api y services (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **4.4** Centralizar tipos en src/types/ (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))

### Fase 5: Best Practices (Semana 6)

- [x] **5.1** Dividir AuthContext en hooks (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **5.2** Agregar useCallback/useMemo sistemáticamente (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **5.3** Llenar todos los catch vacíos (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **5.4** Separar componentes de lógica (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))
- [x] **5.5** Implementar Server Components donde corresponda (ver [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md))

---

## 📊 MÉTRICAS DE ÉXITO

| Métrica | Antes | Después |
|---------|-------|---------|
| Líneas de AuthContext | 695 | < 200 |
| Conflicts de merge | 13+ | 0 |
| console.log encontrados | 56 | 0 (fuera de logger) |
| any en el codebase | ~20 | 0 |
| Dependencias de animación | 3 | 1 |
| Estructura de carpetas | 50+ archivos sueltos | features/ organizado |
| CSP implementada | Parcial | Completa |
| LocalStorage para tokens | Sí | No |

---

## 🚀 ORDEN DE EJECUCIÓN SUGERIDO

```
Semana 1:   0.1 → 0.2 → 0.3 → 0.4 → 0.5  (CRÍTICOS)
Semana 2:   1.1 → 1.2 → 1.3                 (SEGURIDAD)
Semana 3:   2.1 → 2.2 → 2.3 → 2.4 → 2.5   (OPTIMIZACIÓN)
Semana 4:   3.1 → 3.2 → 3.3 → 3.4         (LEGIBILIDAD)
Semana 5:   4.1 → 4.2 → 4.3 → 4.4         (ESTRUCTURA)
Semana 6:   5.1 → 5.2 → 5.3 → 5.4 → 5.5   (BEST PRACTICES)
```

**Total estimado**: 6 semanas (puede reducirse si hay más tiempo disponible)

---

## 🧪 VERIFICACIÓN FINAL

Al completar todo el plan, ejecutar:

```bash
# 1. Build sin errores
npm run build

# 2. Lint sin errores
npm run lint

# 3. Tests pasando (si existen)
npm run test

# 4. Verificar no haya console.log fuera de logger
grep -r "console\." --include="*.ts" --include="*.tsx" src/ | grep -v "logger" | grep -v "node_modules"

# 5. Verificar no haya any
grep -r ": any" --include="*.ts" --include="*.tsx" src/ | grep -v "node_modules" | grep -v "any[]"

# 6. Verificar estructura de carpetas
ls -la src/components/features/
ls -la src/hooks/
ls -la src/api/
ls -la src/types/
```

---

*Plan de refactoring frontend. Migración server (Fases 0–7): [docs/SERVER_MIGRATION.md](./docs/SERVER_MIGRATION.md) · Estado: [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md).*