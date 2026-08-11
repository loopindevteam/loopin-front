# Política de privacidad — Loopin (app cliente)

_Última actualización: 2026-08-11_

> **Nota antes de publicar:** este documento está listo para usarse tal cual,
> pero necesita dos cosas de tu parte antes de poder linkearlo en el App
> Store / Play Store: (1) publicarlo en una URL accesible públicamente
> (por ejemplo una página en loopin-web-test, o un servicio simple de
> hosting estático), y (2) completar los datos de contacto marcados como
> `[COMPLETAR]`. Apple exige el link en App Store Connect antes de aprobar
> cualquier app con login; Google lo exige en Play Console.

## 1. Quiénes somos

Loopin ("nosotros") opera la aplicación móvil Loopin para clientes
(`com.loopin.app`), una plataforma de fidelización que conecta clientes con
comercios adheridos mediante un sistema de puntos y cupones.

Contacto: `[COMPLETAR: email de contacto/soporte]`

## 2. Qué datos recolectamos

Cuando usás la app, recolectamos:

- **Datos de cuenta**: email y contraseña (gestionados por Firebase
  Authentication — no almacenamos tu contraseña, la maneja Firebase).
- **Datos de perfil**: nombre, apellido, DNI, teléfono, fecha de nacimiento y
  localidad, si los completás en tu perfil.
- **Datos de uso del programa de fidelización**: comercios a los que te
  adherís, puntos acumulados y canjeados, historial de transacciones,
  códigos de cupones canjeados.
- **Identificadores técnicos**: el token de sesión de Firebase (guardado de
  forma local y cifrada en el dispositivo, vía `AsyncStorage`) para
  mantenerte con la sesión iniciada entre usos de la app.

No recolectamos ubicación en tiempo real, contactos, fotos ni ningún otro
dato del dispositivo más allá de lo necesario para el funcionamiento de la
app.

## 3. Para qué usamos estos datos

- Autenticarte y mantener tu sesión.
- Mostrarte los comercios adheridos y sus productos/promociones.
- Registrar y mostrar tu saldo de puntos e historial de canjes.
- Procesar el canje de cupones y códigos promocionales.
- Comunicarnos con vos ante problemas con tu cuenta (si nos dejaste un
  medio de contacto).

No vendemos tus datos a terceros. No usamos tus datos para publicidad
personalizada.

## 4. Con quién compartimos datos

- **Firebase (Google)**: autenticación de usuarios. Ver la
  [política de privacidad de Firebase](https://firebase.google.com/support/privacy).
- **Los comercios adheridos** ven tu DNI y nombre únicamente en el momento
  en que canjeás un código en su local, para validar la operación — no ven
  el resto de tu actividad en otros comercios.

No compartimos tus datos con anunciantes ni con terceros para fines de
marketing.

## 5. Dónde se almacenan tus datos

Tus datos de cuenta y actividad se almacenan en nuestro backend (alojado en
`[COMPLETAR: proveedor de hosting del backend de producción]`) y en Firebase
(Google Cloud). El token de sesión se guarda localmente en tu dispositivo.

## 6. Tus derechos

Podés:

- Pedir una copia de los datos que tenemos sobre vos.
- Pedir que corrijamos datos incorrectos.
- Pedir que eliminemos tu cuenta y tus datos asociados.

Para ejercer estos derechos, escribinos a `[COMPLETAR: email de contacto]`.

## 7. Menores de edad

La app no está dirigida a menores de 13 años. Si sos padre/madre/tutor y
creés que un menor a tu cargo nos dio datos personales, contactanos para
eliminarlos.

## 8. Cambios a esta política

Si cambiamos esta política de forma significativa, te avisaremos dentro de
la app antes de que el cambio entre en vigencia.

## 9. Contacto

`[COMPLETAR: email de contacto/soporte]`
