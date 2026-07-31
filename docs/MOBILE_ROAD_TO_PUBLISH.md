# Loopin mobile — Road to Publish

Fuente de verdad para llevar la app cliente desde desarrollo hasta App Store y Google Play.

## Cómo usar este documento

- `[x]` terminado y verificado.
- `[~]` implementado o en trámite, pero todavía no cerrado.
- `[ ]` pendiente.
- No marcar un ítem por tener código solamente: debe pasar su validación indicada.
- `MOBILE_FEATURE_THREAD.md` conserva el historial funcional.
- `MOBILE_CLIENT_FLOW_QA.md` conserva el detalle del smoke cliente.
- Este archivo concentra únicamente preparación, validación y publicación.

## Estado ejecutivo

**Etapa actual:** preparación para beta interna.

**Decisiones de esta iteración:**

- No implementar todavía Sign in with Apple.
- No cambiar todavía el flujo actual de baja/reactivación.
- Preparar acceso a privacidad, términos, eliminación de cuenta y soporte.
- Conectar Firebase nativo productivo.
- Ejecutar el gate completo de calidad antes del primer build preview.

## 1. Producto mobile cliente

- [x] Alcance inicial limitado a rol `cliente`.
- [x] Login, registro, recuperación y logout.
- [x] Home, explorar, detalle de comercio y perfil.
- [x] Credenciales, historiales y cupones.
- [x] Adhesión, generación de cupón y suma de puntos online-only.
- [x] Cache persistente y estados offline para lecturas.
- [~] Pulido visual, accesibilidad y errores en pantallas principales.
- [ ] Smoke completo con datos reales aprobado en iPhone.
- [ ] Smoke completo con datos reales aprobado en Android físico.

## 2. Identidad y configuración de aplicación

- [x] Variante development separada.
- [x] Variante preview separada.
- [x] Variante production con `com.loopin.app`.
- [x] Nombre productivo `Loopin`.
- [x] Ícono y splash claros configurados.
- [ ] Verificar visualmente ícono y splash en iOS y Android productivos.
- [ ] Confirmar versión inicial de marketing.
- [ ] Confirmar numeración automática de builds en EAS.

## 3. Firebase y autenticación nativa

- [x] Firebase Auth email/password integrado.
- [x] Persistencia nativa de sesión configurada.
- [x] `GoogleService-Info.plist` recibido para `com.loopin.app`.
- [x] `google-services.json` recibido para `com.loopin.app`.
- [x] Archivos Firebase declarados en la variante production de `app.config.js`.
- [~] Google Sign-In implementado en el cliente.
- [ ] Confirmar cliente OAuth Web productivo.
- [ ] Confirmar cliente OAuth iOS para `com.loopin.app`.
- [ ] Registrar SHA-1/SHA-256 de debug Android.
- [ ] Registrar SHA-1/SHA-256 de EAS/Play App Signing.
- [ ] Rebuild nativo y prueba Google login en iPhone.
- [ ] Rebuild nativo y prueba Google login en Android.
- [ ] Definir resolución de Sign in with Apple antes de App Store Review.

Nota: los archivos Firebase recibidos son productivos. No se aplican a development o preview porque esas variantes usan otros bundle/package IDs y necesitan aplicaciones Firebase propias.

## 4. Legal y soporte

### App

- [x] Sección centralizada `Perfil → Legal y soporte`.
- [x] Entrada Política de privacidad.
- [x] Entrada Términos y condiciones.
- [x] Entrada Eliminar cuenta.
- [x] Entrada Contactar soporte por WhatsApp.
- [x] URLs legales centralizadas por variables `EXPO_PUBLIC_*`.
- [~] Política de privacidad en redacción/trámite.
- [~] Términos y condiciones en redacción/trámite.
- [~] Página/proceso público de eliminación en definición.

### URLs públicas requeridas

- [ ] Publicar URL HTTPS de privacidad.
- [ ] Publicar URL HTTPS de términos.
- [ ] Publicar URL HTTPS de eliminación de cuenta.
- [ ] Completar las tres URLs en ambientes preview y production.
- [ ] Verificar que las páginas abran sin login y desde el teléfono.
- [ ] Confirmar correo/canal de soporte público.

Variables:

```env
EXPO_PUBLIC_PRIVACY_POLICY_URL=
EXPO_PUBLIC_TERMS_URL=
EXPO_PUBLIC_ACCOUNT_DELETION_URL=
```

### Pendientes deliberados

- [ ] Definir eliminación completa de cuenta y datos con backend/legal.
- [ ] Implementar el flujo final de eliminación dentro de la app.
- [ ] Mantener claramente separada la baja reversible de la eliminación definitiva.

## 5. Gate de calidad previo a beta

### Automatizado

- [x] `pnpm --ignore-workspace --dir mobile run typecheck` (2026-07-21).
- [x] `pnpm --ignore-workspace --dir mobile run test` (107 tests, 2026-07-21).
- [x] `pnpm --ignore-workspace --dir mobile exec expo install --check` (2026-07-21).
- [x] `APP_VARIANT=production pnpm --dir mobile exec expo config --type public` (2026-07-21).
- [ ] Revisar que ningún secreto, token o `.env` esté staged.

### Auth y sesión

- [ ] Instalación limpia y primer arranque.
- [ ] Login email/password.
- [ ] Registro y verificación de email.
- [ ] Recuperación de contraseña.
- [ ] Google login en build nativo.
- [ ] Restauración de sesión después de cerrar la app.
- [ ] Logout y limpieza de cache local.
- [ ] Token vencido, `401`, `403` funcional y cuenta inactiva.

### Flujo cliente

- [ ] Explorar y buscar comercio.
- [ ] Abrir detalle y refrescar.
- [ ] Adherirse a comercio.
- [ ] Generar cupón.
- [ ] Ver cupón activo/canjeado/cumpleaños.
- [ ] Sumar puntos con código.
- [ ] Ver credenciales e historiales.
- [ ] Editar perfil.

### Red, resiliencia y seguridad

- [ ] Abrir con cache y modo avión.
- [ ] Abrir sin cache y modo avión.
- [ ] Bloquear adhesión, cupón y suma de puntos offline.
- [ ] Confirmar `retry: 0` y ausencia de cola en mutations sensibles.
- [ ] Probar API lenta, error 500, 429 y payload inválido.
- [ ] Confirmar que logs no muestran tokens, códigos ni datos personales.
- [ ] Background/foreground y reinicio en frío.

### UX y accesibilidad

- [ ] Teclado no tapa inputs y las pantallas scrollean cuando corresponde.
- [ ] VoiceOver en login, registro, tabs, Perfil y acciones sensibles.
- [ ] TalkBack en los mismos flujos.
- [ ] Contraste y texto dinámico.
- [ ] Safe areas en dispositivos chicos y grandes.
- [ ] Modo claro consistente.
- [ ] Estados loading, skeleton, empty, error y offline.
- [ ] Permisos denegados probados antes de agregar nuevos permisos nativos.

## 6. Builds internos

- [ ] Cuenta Expo/EAS vinculada al proyecto correcto.
- [ ] Credenciales Apple configuradas.
- [ ] Credenciales Android configuradas.
- [ ] Variables preview configuradas en EAS.
- [ ] Variables production configuradas en EAS.
- [ ] Build preview iOS generado e instalado.
- [ ] Build preview Android generado e instalado.
- [ ] QA interno firma ambos builds.

```bash
cd mobile
eas build --profile preview --platform ios
eas build --profile preview --platform android
```

## 7. App Store Connect

- [ ] Apple Developer Program activo a nombre del titular definitivo.
- [ ] App creada en App Store Connect con bundle `com.loopin.app`.
- [ ] Nombre, subtítulo, descripción y palabras clave.
- [ ] Categoría, clasificación etaria y disponibilidad por país.
- [ ] Privacy Policy URL y Support URL.
- [ ] App Privacy completado según el comportamiento real.
- [ ] Capturas de todos los tamaños requeridos.
- [ ] Cuenta demo e instrucciones para revisión.
- [ ] Backend y Firebase disponibles durante App Review.
- [ ] Build production subido.
- [ ] Revisión interna final.
- [ ] Envío a App Review.

## 8. Google Play Console

- [ ] Cuenta Play Console verificada a nombre del titular definitivo.
- [ ] App creada con package `com.loopin.app`.
- [ ] Store listing, categoría, clasificación y países.
- [ ] Política de privacidad configurada.
- [ ] Data Safety completado según el comportamiento real.
- [ ] URL pública de eliminación declarada.
- [ ] Capturas, ícono y feature graphic.
- [ ] Android App Bundle productivo generado.
- [ ] Internal testing aprobado.
- [ ] Closed testing completado si la cuenta lo exige.
- [ ] Solicitud de acceso a producción aprobada si corresponde.
- [ ] Release productivo creado.

## 9. Lanzamiento y operación

- [ ] Crash reporting con ambiente y versión, sin información sensible.
- [ ] Canal interno y responsable de incidentes.
- [ ] Monitoreo de login, API, crashes y reseñas.
- [ ] Rollout gradual definido.
- [ ] Criterio de pausa/rollback definido.
- [ ] Renovación anual Apple asignada.
- [ ] Revisión periódica de App Privacy y Data Safety.

## Comandos de release

```bash
cd mobile
pnpm run config:development
pnpm run config:production
eas build --profile preview --platform all
eas build --profile production --platform all
eas submit --profile production --platform ios
eas submit --profile production --platform android
```

## Próximo checkpoint

Cerrar, en este orden:

1. validación de configuración production de Firebase;
2. URLs legales públicas;
3. gate automatizado y smoke real iOS/Android;
4. builds preview;
5. pendientes obligatorios de cada tienda.
