# Customer Connect — Revisión técnica y Manual de uso

> Última actualización: 8 de diciembre de 2026 · Versión de la app: 1.1.0 (estable)

---

## 0. Qué es este proyecto

Aunque el proyecto se recordaba como una "página de apuestas", **el código no contiene nada de apuestas**
(no hay cuotas, eventos, saldo, billetera ni tickets). Es **Customer Connect**, una app de
**atención al cliente** con dos roles:

| Rol | Qué puede hacer |
|---|---|
| **Cliente** | Registrarse, recuperar su contraseña, ver la información de la empresa (misión, visión), ver los servicios, enviar preguntas, ver el historial de respuestas y contactar a la empresa (correo, teléfono y mapa). |
| **Administrador** | Ver un panel con estadísticas, buscar y responder preguntas, buscar usuarios y darles o quitarles el rol de administrador, editar la información de la empresa y crear, editar o borrar servicios. |

Cuando un admin responde, una **Cloud Function** avisa al cliente con una notificación push (Expo) y,
opcionalmente, un correo (SMTP).

---

## 1. Tecnologías

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | **Expo** (React Native multiplataforma: Android, iOS y Web) | SDK 54 |
| UI | **React** / **React Native** / **react-native-web** | 19.1 / 0.81.5 / 0.21 |
| Navegación | **Expo Router** (rutas por archivos: `(auth)`, `/client`, `/admin`) | 6.0 |
| Lenguaje | **TypeScript** (modo `strict`) | 5.9 |
| Backend | **Firebase**: Authentication (correo/contraseña) + **Cloud Firestore** | SDK web 12.x |
| Funciones servidor | **Firebase Cloud Functions v2** (Node 22) + `firebase-admin` + **Nodemailer** | functions 6.x |
| Notificaciones | **expo-notifications** + API de Expo Push | 0.32 |
| Íconos | `@expo/vector-icons` (Ionicons) | 15 |
| Pruebas | `@firebase/rules-unit-testing` + emulador de Firestore + `node --test` | 5.x |
| Calidad | ESLint (`eslint-config-expo`), React Compiler experimental, rutas tipadas, GitHub Actions | — |
| Hosting web | **Vercel** (sitio estático generado con `expo export`) | — |

### Estructura

```
app/
  index.tsx                → decide a dónde mandar al usuario según su rol
  (auth)/login, register   → URLs /login y /register
  client/…                 → URLs /client/... (empresa, servicios, preguntar, historial, contacto)
  admin/…                  → URLs /admin/...  (panel, preguntas, usuarios, empresa, servicios)
components/                → Screen, Button, TextField, Loading, ErrorState, MapPreview
constants/strings.ts       → todos los textos en español (listo para i18n)
constants/limits.ts        → límites de longitud (iguales a los de firestore.rules)
contexts/AuthContext.tsx   → sesión, perfil y token push
hooks/useSubscription.ts   → suscripciones en tiempo real con carga, error y reintento
services/                  → acceso a Firebase (auth, company, questions, services, users, notifications)
services/firebaseAuth*.ts  → sesión persistente: navegador en web, AsyncStorage en móvil
utils/dialog.ts            → notify() y confirmAsync(): alertas que funcionan en web y móvil
utils/icons.ts             → valida nombres de íconos de Ionicons
functions/index.js         → Cloud Function onQuestionAnswered
firestore.rules            → reglas de seguridad
tests/                     → pruebas de las reglas de Firestore
.github/workflows/ci.yml   → integración continua (CI)
vercel.json                → configuración de despliegue web
```

---

## 2. Estado verificado

| Prueba | Comando | Resultado |
|---|---|---|
| Tipos | `npm run typecheck` | ✅ Sin errores (también sin los tipos generados, como en CI) |
| Lint | `npm run lint` | ✅ Sin advertencias |
| Reglas de Firestore | `npm run test:rules` | ✅ 16 de 16 pruebas pasan en el emulador |
| Build web | `npm run build:web` | ✅ 17 rutas estáticas sin duplicados; bundle JS de 3.22 MB |
| Prueba en navegador | build estático servido en local | ✅ Login, validaciones y redirección de `/admin` sin sesión; sin errores en consola |
| Cloud Function | `node --check functions/index.js` | ✅ Sintaxis válida |
| Android / iOS | — | ⚠️ No se probó en un dispositivo |
| Flujo completo con Firebase real | — | ⚠️ No se probó (registro, preguntas y respuestas contra tu proyecto) |

`npm run check` ejecuta tipos, lint y pruebas de reglas de una vez. GitHub Actions corre todo esto, más el
build web, en cada push a `main` y en cada pull request.

---

## 3. Errores encontrados y cómo se resolvieron

Todos los errores de la revisión inicial están **resueltos**.

### 🔴 Críticos / seguridad

| # | Problema | Solución |
|---|---|---|
| 1 | Un cliente podía hacer que la Cloud Function enviara correos a cualquier dirección (`userEmail` sin validar). | Las reglas exigen `userEmail == request.auth.token.email`, y la función obtiene el correo desde Firebase Auth. |
| 2 | `Alert.alert` no hace nada en web: no se veían mensajes y era imposible borrar servicios. | `utils/dialog.ts` con `notify()` y `confirmAsync()` (diálogos del navegador en web, nativos en móvil). |
| 3 | Rutas duplicadas en web (`/services`, `/`): al recargar, el usuario caía en la pantalla equivocada. | Carpetas `app/admin` y `app/client`, con URLs únicas `/admin/...` y `/client/...`. |

### 🟠 Importantes

| # | Problema | Solución |
|---|---|---|
| 4 | La sesión no persistía en Android/iOS. | `services/firebaseAuth.native.ts` usa `initializeAuth` con `AsyncStorage`. |
| 5 | Sin `.env`, Firebase lanzaba `auth/invalid-api-key` y la app quedaba en blanco. | Configuración de relleno cuando faltan las variables; la app muestra el aviso de configuración. |
| 6 | Pantallas cargando para siempre si Firestore fallaba. | Hook `useSubscription` + componente `ErrorState` con botón **Reintentar** en todas las pantallas. Si falla la carga del perfil, también aparece **Reintentar** en lugar de un spinner infinito. |
| 7 | Responder una pregunta podía fallar en silencio. | Manejo de errores con mensaje, más una confirmación antes de enviar (la respuesta no se puede editar). |
| 8 | Cloud Functions en Node 20 (fin de vida). | Actualizado a Node 22. |

### 🟡 Menores

| # | Problema | Solución |
|---|---|---|
| 9 | Carrera al registrarse: el perfil se escribía dos veces y podía quedar sin nombre. | `registerWithEmail` es el único que crea el perfil; `AuthContext` espera a que termine. |
| 10 | El panel descargaba todos los usuarios para contarlos. | `getCountFromServer`. |
| 11 | Las reglas no validaban campos ni longitudes. | Reglas con `hasOnly`, límites de longitud, `createdAt == request.time`, respuesta única y firmada, y cambios de rol limitados. Probado con 16 pruebas. |
| 12 | Textos fuera de `strings.ts`. | Movidos a `constants/strings.ts`. |
| 13 | La Cloud Function notificaba en inglés. | Mensajes en español. |
| 14 | Las tarjetas de servicio eran botones que no hacían nada. | Ahora son tarjetas normales. |
| 15 | Archivos sobrantes de la plantilla de Expo. | Eliminados (componentes, imágenes `react-logo*` y `scripts/reset-project.js`). README reescrito. |
| 16 | No se podía promover admins desde la app. | Botón en **Usuarios** (con confirmación; nadie puede cambiar su propio rol). |
| 17 | El mapa era un texto "pendiente". | Google Maps incrustado en web; en móvil, la dirección con el botón **Abrir mapa**. |

### Mejoras adicionales de estabilidad
- Si falla la notificación push al iniciar sesión, ya no bloquea el acceso.
- Si llega una actualización en tiempo real mientras el admin edita la empresa, ya no borra lo que estaba escribiendo.
- El correo de contacto de la empresa se valida antes de guardar.
- Los nombres de íconos de servicios se validan; un nombre inválido ya no muestra un "?".
- Contador de caracteres y límites en los formularios, iguales a los de las reglas.

---

## 4. Ventajas, desventajas y fortalezas

### Fortalezas
- **Arquitectura limpia:** pantallas → servicios → Firebase. Ninguna pantalla habla con Firebase directamente.
- **Un solo código para web, Android e iOS.**
- **TypeScript estricto**, lint limpio y **reglas de seguridad probadas automáticamente**.
- **Tiempo real** con manejo de errores y reintento.
- **Seguridad por roles en el servidor** (reglas de Firestore), no solo ocultando botones.
- **Textos centralizados** en `constants/strings.ts`, listos para otros idiomas.
- **Modo claro/oscuro** automático.
- Variables sensibles fuera del repositorio (`.env` ignorado, `.env.example` incluido).

### Ventajas
- Firebase evita montar y mantener un servidor propio; capa gratuita generosa.
- Vercel sirve la versión web gratis con HTTPS y despliegue automático desde Git.
- Agregar una pantalla = agregar un archivo en `app/`.

### Desventajas
- Fuerte dependencia de Firebase (vendor lock-in) y costo por lectura: `isAdmin()` hace un `get()` extra en cada petición.
- Bundle web pesado (3.2 MB) para una app pequeña.
- Sin paginación: con miles de preguntas, el admin descarga todo.
- Sin notificaciones push en web.
- Las pantallas no tienen pruebas automáticas; solo las reglas.

---

## 5. Ideas

### ✅ Implementadas
- Diálogos compatibles con web.
- Pantalla de error con **Reintentar**.
- Recuperar contraseña (`sendPasswordResetEmail`), sin revelar si el correo existe.
- Dar o quitar el rol de administrador desde **Usuarios**.
- Mapa real en web (Google Maps incrustado).
- Búsqueda en preguntas y en usuarios.
- Pruebas automáticas de las reglas con el emulador de Firestore, y CI en GitHub Actions.

### Pendientes (funciones nuevas, no necesarias para la estabilidad)
**Medianas**
- **Conversación por pregunta** (hilo de mensajes en vez de una sola respuesta).
- Paginación en preguntas del admin.
- Adjuntar imágenes a las preguntas (Firebase Storage).
- Respuestas predefinidas (plantillas) para el admin.
- Notificaciones push en web (Firebase Cloud Messaging).
- Custom Claims de Firebase para el rol admin (más rápido y barato que `get()` en reglas).
- Mapa embebido en móvil (`react-native-maps`, requiere claves de API).

**Grandes**
- Asistente con IA que sugiera respuestas al admin a partir de preguntas anteriores y del catálogo de servicios.
- Panel de métricas: tiempo promedio de respuesta, preguntas por servicio, satisfacción (calificación 1–5).
- Multiempresa (cada empresa con su propio espacio).
- Pruebas de pantallas (Jest + React Native Testing Library).

**Si se quiere retomar la idea de apuestas:** sería un proyecto prácticamente nuevo (eventos, cuotas, saldo,
transacciones atómicas en servidor). Además requiere licencia de juego en el país donde opere, verificación de
edad e identidad (KYC), herramientas de juego responsable y procesadores de pago autorizados. Se recomienda
empezar en modo "puntos sin valor monetario" (predicciones entre amigos) para evitar esas obligaciones.

---

## 6. Despliegue

### 6.1 Firebase (hacerlo primero)
Las reglas y la función protegen los datos; **Vercel no las despliega**:

```powershell
npx firebase-tools deploy --only firestore:rules,firestore:indexes,functions
```

> ⚠️ Las reglas nuevas rechazan documentos con campos inesperados. Si ya tenías datos de pruebas antiguos,
> revisa que sigan el formato actual (sección 7.3).

En **Firebase Console → Authentication → Templates** puedes traducir al español el correo de recuperación de contraseña.

### 6.2 Vercel
`vercel.json` ya está configurado (`npx expo export --platform web` → carpeta `dist`, con URLs limpias).

1. Subir el proyecto a GitHub (sin el archivo `.env`).
2. En vercel.com → **Add New → Project** → importar el repositorio.
3. En **Settings → Environment Variables** agregar las 6 variables `EXPO_PUBLIC_FIREBASE_*` (los mismos valores del `.env`).
4. **Deploy.**
5. En **Firebase Console → Authentication → Settings → Authorized domains**, agregar el dominio `tu-proyecto.vercel.app`.
6. Crear el primer admin: registrarse en la app y, **solo esta vez**, en Firestore cambiar `users/{uid}.role` a `"admin"`.
   Los siguientes administradores se crean desde **Usuarios** en la app.

> Las variables `EXPO_PUBLIC_*` se incrustan en el JavaScript al compilar: si las cambias en Vercel, hay que **volver a desplegar**.

---

## 7. Manual de uso — Qué SÍ y qué NO hacer

### 7.1 Cliente

| ✅ Debe hacer | ❌ No debe hacer |
|---|---|
| Registrarse con un correo real y una contraseña de al menos 6 caracteres. | Usar la misma contraseña de su banco o correo personal. |
| Si olvida la contraseña, escribir su correo y tocar **¿Olvidaste tu contraseña?**. | Pedir la contraseña al administrador: nadie puede verla. |
| Escribir un **asunto** corto (máx. 120 caracteres) y una **pregunta** clara (máx. 2000). | Enviar la misma pregunta varias veces (todas quedan registradas). |
| Revisar **Historial** para ver si su pregunta pasó de *Pendiente* a *Respondida*. | Compartir datos sensibles (contraseñas, números de tarjeta) dentro de una pregunta. |
| Aceptar las notificaciones en el móvil para enterarse de las respuestas. | Esperar notificaciones push en la versión web (no están soportadas). |
| Usar **Contacto** para escribir, llamar o ver el mapa. | Intentar entrar a `/admin`: el sistema lo redirige. |
| Si aparece "No se pudo cargar la información", revisar la conexión y tocar **Reintentar**. | — |
| Cerrar sesión en equipos compartidos (**Empresa → Cerrar sesión**). | — |

### 7.2 Administrador

| ✅ Debe hacer | ❌ No debe hacer |
|---|---|
| Revisar el **Panel** para ver cuántas preguntas están pendientes. | Compartir su cuenta: todas las respuestas quedan firmadas con su `uid`. |
| En **Preguntas**, usar el buscador y el filtro *Pendientes*, tocar una tarjeta y responder. | Responder sin revisar: **una respuesta no se puede editar** (la app pide confirmación). |
| Mantener actualizada la información de **Empresa** con un correo de contacto válido. | Dejar vacío el correo de contacto: los clientes no podrán escribir. |
| En **Servicios**, usar nombres de íconos válidos de Ionicons (ej. `build-outline`, `cart-outline`). | Escribir nombres de íconos inventados: la app los rechaza. |
| Confirmar el borrado de un servicio en el diálogo. | Borrar servicios sin revisar: el borrado es permanente. |
| Dar el rol de administrador desde **Usuarios** solo a personas de confianza. | Dejar la app sin administradores: nadie puede quitarse su propio rol, así que siempre queda al menos uno. |

### 7.3 Desarrollador / mantenimiento

| ✅ Debe hacer | ❌ No debe hacer |
|---|---|
| Copiar `.env.example` a `.env` y llenar los valores antes de `npm start`. | **Subir `.env` a Git** ni pegar claves en el código. |
| Ejecutar `npm run check` antes de cada commit (necesita Java 11+ para el emulador). | Hacer push con CI en rojo. |
| Agregar textos nuevos en `constants/strings.ts`. | Escribir textos directamente en las pantallas. |
| Acceder a Firebase solo desde `services/`. | Llamar a Firestore directamente desde un componente. |
| Al agregar un campo a un documento, actualizar a la vez `firestore.rules`, `constants/limits.ts` y `tests/`. | Agregar campos solo en la app: las reglas los rechazarán (`hasOnly`). |
| Usar `useSubscription` + `ErrorState` para nuevas pantallas con datos en tiempo real. | Dejar un `setReady(true)` sin mostrar el error. |
| Usar `notify()` / `confirmAsync()` de `utils/dialog.ts`. | Usar `Alert.alert` directamente (no funciona en web). |
| Usar `npx expo install <paquete>` para dependencias de Expo. | Usar `npm install` para paquetes de Expo (puede instalar versiones incompatibles). |
| Desplegar reglas y funciones con `firebase-tools` después de cambiarlas. | Abrir las reglas (`allow read, write: if true`) "para probar"; usar el emulador. |
| Redesplegar en Vercel después de cambiar variables de entorno. | — |

---

## 8. Siguientes pasos

1. Subir el repositorio a GitHub y conectar Vercel (sección 6.2).
2. Desplegar reglas, índices y funciones en Firebase (sección 6.1).
3. Probar el flujo completo con tu proyecto real: registro, pregunta, respuesta y notificación.
4. Probar en un dispositivo Android o iOS (sesión persistente y notificaciones push).
5. Elegir funciones nuevas de la sección 5.
