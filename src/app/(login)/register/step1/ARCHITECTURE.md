# Arquitectura RegisterStep1

## 📁 Estructura de Archivos

```
register/step1/
├── views/
│   ├── RegisterStep1FormView.tsx          # Vista del formulario (100% presentacional)
│   └── RegisterStep1VerificationView.tsx   # Vista de verificación (100% presentacional)
├── hooks/
│   ├── usePasswordVisibility.ts            # Estado de mostrar/ocultar contraseñas
│   ├── useRegisterStep1Form.ts             # react-hook-form + zod + validaciones
│   ├── useRegisterStep1Submit.ts           # Firebase: createUser, sendEmail, signOut
│   ├── useEmailVerification.ts             # Verificación de email + reenvío
│   ├── useEmailResendCooldown.ts           # Cooldown para reenvío de emails
│   └── useRegisterStep1AuthGuard.ts        # AuthContext + redirecciones
├── RegisterStep1Container.tsx             # Orquestador principal
└── page.tsx                                 # Entry point (solo importa Container)
```

## 🔄 Flujo de Datos

```
┌─────────────────────────────────────────────────────────────┐
│                        page.tsx                              │
│                    (Entry Point)                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              RegisterStep1Container                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  useRegisterStep1AuthGuard                           │  │
│  │  - Verifica estado de autenticación                  │  │
│  │  - Redirige si es necesario                           │  │
│  │  - Detecta email no verificado                       │  │
│  └──────────────────────────────────────────────────────┘  │
│                       │                                     │
│         ┌─────────────┴─────────────┐                      │
│         │                           │                       │
│         ▼                           ▼                       │
│  ┌──────────────┐          ┌──────────────┐               │
│  │   FORM VIEW  │          │ VERIFICATION │                │
│  │              │          │     VIEW     │                │
│  └──────┬───────┘          └──────┬───────┘               │
│         │                         │                         │
│  ┌──────▼─────────────────────────▼──────┐                │
│  │  useRegisterStep1Form                  │                │
│  │  - react-hook-form                    │                │
│  │  - zod validation                     │                │
│  │  - validateEmailDomain                │                │
│  └──────┬────────────────────────────────┘                │
│         │                                                 │
│  ┌──────▼────────────────────────────────┐               │
│  │  useRegisterStep1Submit                │               │
│  │  - createUserWithEmailAndPassword     │               │
│  │  - sendEmailVerification              │               │
│  │  - signOut                            │               │
│  │  - Manejo de errores Firebase         │               │
│  └──────┬────────────────────────────────┘               │
│         │                                                 │
│         ▼ (si success)                                    │
│  ┌──────────────────────────────────────┐                │
│  │  useEmailVerification                 │                │
│  │  - checkEmailVerification            │                │
│  │  - resendVerificationEmail           │                │
│  │  - updateStep1Data                   │                │
│  └──────┬───────────────────────────────┘               │
│         │                                                 │
│  ┌──────▼────────────────────────────────┐               │
│  │  useEmailResendCooldown                │               │
│  │  - Cooldown de 60s                    │               │
│  │  - Cálculo de timeLeft                │               │
│  │  - Force cooldown (5min)              │               │
│  └───────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Responsabilidades

### Views (100% Presentacionales)
- **RegisterStep1FormView**: Renderiza formulario, recibe props, no tiene lógica
- **RegisterStep1VerificationView**: Renderiza vista de verificación, recibe props, no tiene lógica

### Hooks (Una Responsabilidad Cada Uno)

1. **usePasswordVisibility**: Estado de mostrar/ocultar contraseñas
2. **useRegisterStep1Form**: Formulario con react-hook-form + validaciones zod
3. **useRegisterStep1Submit**: Lógica de creación de usuario en Firebase
4. **useEmailVerification**: Verificación y reenvío de emails
5. **useEmailResendCooldown**: Cooldown para evitar spam de reenvíos
6. **useRegisterStep1AuthGuard**: Protección de ruta y redirecciones

### Container
- **RegisterStep1Container**: Orquesta todos los hooks y decide qué vista mostrar
- NO tiene lógica de negocio, solo coordina

## 🧠 Filosofía

✅ **"Las vistas son tontas"** - Solo renderizan, no piensan
✅ **"Los hooks piensan"** - Cada hook tiene una responsabilidad única
✅ **"Nada se mezcla"** - Separación clara de concerns
✅ **"Nada se repite"** - DRY principle aplicado

## 📤 Props Flow

### FormView Props
```typescript
{
  register: UseFormRegister<Step1Data>
  errors: FieldErrors<Step1Data>
  isValid: boolean
  isLoading: boolean
  showPassword: boolean
  showConfirmPassword: boolean
  onTogglePassword: () => void
  onToggleConfirmPassword: () => void
  onSubmit: () => void
}
```

### VerificationView Props
```typescript
{
  email: string
  isCheckingVerification: boolean
  canResendEmail: boolean
  timeLeft: number
  onCheckVerification: () => void
  onResendEmail: () => void
}
```

## 🔐 Flujo de Autenticación

1. **AuthGuard** verifica estado inicial
2. Si ya autenticado → redirige a `/home`
3. Si necesita onboarding → redirige a `/onboarding`
4. Si email no verificado → muestra vista de verificación
5. Si todo OK → muestra formulario

## 📧 Flujo de Verificación

1. Usuario completa formulario
2. **useRegisterStep1Submit** crea usuario en Firebase
3. Envía email de verificación
4. Cierra sesión (signOut)
5. Muestra vista de verificación
6. Usuario puede:
   - Verificar manualmente (checkEmailVerification)
   - Reenviar email (con cooldown)
   - Ir al login

## ⚡ Cooldown System

- **Cooldown normal**: 60 segundos
- **Cooldown forzado**: 5 minutos (si hay error de too-many-requests)
- **Cálculo de timeLeft**: Se actualiza automáticamente

