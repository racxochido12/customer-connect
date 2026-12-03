# Customer Connect — Revisión técnica y Manual de uso

> Fecha de revisión: 3 de diciembre de 2026 · Versión de la app: 1.0.0 (sin terminar)

---

## 0. Aclaración importante: qué es realmente este proyecto

Aunque el proyecto se recordaba como una "página de apuestas", **el código no contiene nada de apuestas**
(no hay cuotas, eventos, saldo, billetera ni tickets). Lo que existe es **Customer Connect**, una app de
**atención al cliente** con dos roles:

| Rol | Qué puede hacer |
|---|---|
| **Cliente** | Registrarse, ver información de la empresa (misión, visión), ver servicios, enviar preguntas, ver el historial de respuestas y contactar (correo, teléfono, mapa). |
| **Administrador** | Ver un panel con estadísticas, responder preguntas, ver usuarios registrados, editar la información de la empresa y crear/editar/borrar servicios. |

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
| Funciones servidor | **Firebase Cloud Functions v2** (Node 20) + `firebase-admin` + **Nodemailer** | functions 6.x |
| Notificaciones | **expo-notifications** + API de Expo Push | 0.32 |
| Íconos | `@expo/vector-icons` (Ionicons) | 15 |
| Calidad | ESLint (`eslint-config-expo`), React Compiler experimental, rutas tipadas | — |
| Hosting web | **Vercel** (sitio estático generado con `expo export`) | — |

### Estructura

```
app/
  index.tsx              → decide a dónde mandar al usuario según su rol
  (auth)/login, register
  client/index, services, ask, history, contact   → URLs /client/...
  admin/index, questions, users, company, services → URLs /admin/...
components/              → Screen, Button, TextField, Loading
constants/strings.ts     → todos los textos en español (listo para i18n)
contexts/AuthContext.tsx → sesión + perfil + token push
services/                → acceso a Firebase (auth, company, questions, services, users, notifications)
utils/dialog.ts          → notify() y confirmAsync(): alertas que funcionan en web y móvil
functions/index.js       → Cloud Function onQuestionAnswered
firestore.rules          → reglas de seguridad
vercel.json              → configuración de despliegue web
```

---

## 2. Estado verificado

| Prueba | Resultado |
|---|---|
| `npx tsc --noEmit` (tipos) | ✅ Sin errores |
| `npx expo lint` | ✅ Sin advertencias |
| `npx expo export --platform web` | ✅ Compila; 17 rutas estáticas sin duplicados; bundle JS de **3.21 MB** |
| Pruebas automáticas | ❌ No existen |

---

## 3. Errores encontrados

Ordenados de más grave a menos grave.

### 🔴 Críticos / seguridad

1. ✅ **ARREGLADO** — **Un cliente podía hacer que la Cloud Function envíe correos a cualquier dirección.**
   `firestore.rules` valida `userId` al crear una pregunta, pero **no valida `userEmail`**. La función
   `onQuestionAnswered` (`functions/index.js:76`) envía el correo a `after.userEmail`. Un usuario malicioso
   puede crear preguntas con el correo de un tercero.
   **Solución aplicada:** la regla `create` exige `userEmail == request.auth.token.email`, y la función ahora obtiene
   el correo desde Firebase Auth (`admin.auth().getUser`) en vez de confiar en el documento.
   ⚠️ Hay que **desplegar** reglas y función para que tome efecto (ver sección 6).

2. ✅ **ARREGLADO** — **Las alertas no funcionaban en la versión web (Vercel).** En `react-native-web`, `Alert.alert()` es una
   función vacía. Consecuencias en web:
   - "Pregunta enviada", "Guardado", mensajes de error y validaciones **nunca se muestran**.
   - **Borrar un servicio es imposible** (`app/admin/services.tsx`): el botón de confirmación vive dentro de `Alert`.
   **Solución aplicada:** nuevo `utils/dialog.ts` con `notify()` y `confirmAsync()` (usa `window.alert`/`window.confirm` en web
   y `Alert` en móvil). Todas las pantallas lo usan; borrar servicios ya funciona en web.

3. ✅ **ARREGLADO** — **Rutas duplicadas en web.** Los grupos `(admin)` y `(client)` no agregan segmento a la URL, así que
   `/(admin)/services` y `/(client)/services` son **ambos `/services`**, y `app/index.tsx`, `(admin)/index` y
   `(client)/index` son **todos `/`**. En web, al recargar la página o compartir un enlace, el usuario cae en la
   pantalla equivocada o es redirigido al inicio.
   **Solución aplicada:** las carpetas se renombraron a `app/admin` y `app/client`; ahora las URLs son `/admin/...` y
   `/client/...`, únicas y recargables.

### 🟠 Importantes

4. **La sesión no persiste en Android/iOS.** `services/firebase.ts` usa `getAuth()`, que en React Native guarda la
   sesión solo en memoria: al cerrar la app, el usuario debe volver a iniciar sesión. Ya está instalado
   `@react-native-async-storage/async-storage`, pero no se usa.
   **Arreglo:** `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })` en nativo.

5. **El aviso "configura tu .env" nunca aparece.** Si faltan las variables, Firebase lanza `auth/invalid-api-key`
   al importar `services/firebase.ts`, antes de que `isFirebaseConfigured()` se evalúe → pantalla en blanco.
   **Arreglo:** no inicializar Auth/Firestore si `isFirebaseConfigured()` es falso.

6. **Pantallas cargando para siempre.** En `app/client/index.tsx:33`, `app/client/contact.tsx:40` y
   `app/admin/company.tsx:44`, si Firestore devuelve error se pone `ready = true` pero `info` queda `null`,
   y la condición `!ready || !info` deja el spinner infinito. **Arreglo:** mostrar un mensaje de error con botón "Reintentar".

7. **Responder una pregunta puede fallar en silencio.** `onSendAnswer` en `app/admin/questions.tsx:57` tiene
   `try/finally` sin `catch`: si falla, el admin no se entera.

8. **Cloud Functions en Node 20.** Node 20 llegó a fin de vida (abril 2026). Cambiar `functions/package.json` → `"node": "22"`.

### 🟡 Menores

9. Carrera al registrarse: `onAuthStateChanged` puede crear el perfil (sin nombre) antes que `registerWithEmail`; el segundo `setDoc` lo sobrescribe. Funciona, pero hace escrituras dobles.
10. El panel admin descarga **todos** los usuarios solo para contarlos (`app/admin/index.tsx:36`). Usar `getCountFromServer`.
11. Las reglas no validan longitud ni campos extra (un cliente podría crear una pregunta con campo `answer` ya escrito o textos de 1 MB).
12. Textos sueltos fuera de `strings.ts`: `'Servicios disponibles'`, `'Agrega una dirección en el panel admin.'`, `'Ej: build-outline'`.
13. La Cloud Function envía notificaciones **en inglés** mientras la app está en español.
14. Las tarjetas de servicio del cliente son `Pressable` pero no hacen nada al tocarlas.
15. Quedan archivos de la plantilla de Expo sin usar: `hello-wave.tsx`, `parallax-scroll-view.tsx`, `external-link.tsx`, `haptic-tab.tsx`, `collapsible.tsx`, imágenes `react-logo*`, `scripts/reset-project.js`. El `README.md` es el de la plantilla.
16. No hay forma de promover a alguien a admin desde la app (hay que editar Firestore a mano).
17. El "mapa" en Contacto es solo un texto "Mapa (pendiente)".

---

## 4. Ventajas, desventajas y fortalezas

### Fortalezas
- **Arquitectura limpia:** pantallas → servicios → Firebase. Ninguna pantalla habla con Firebase directamente.
- **Un solo código para web, Android e iOS.**
- **TypeScript estricto** sin errores y lint limpio.
- **Tiempo real:** preguntas, servicios e info de empresa se actualizan solos (`onSnapshot`).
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
- Sin pruebas automáticas, sin CI.
- La experiencia web está por detrás de la móvil (alertas, URLs duplicadas, sin notificaciones push en web).
- Sin paginación: con miles de preguntas, el admin descarga todo.

---

## 5. Ideas nuevas para implementar

**Rápidas (1–2 días)**
- Helper de alertas/confirmaciones compatible con web.
- Pantalla de error con "Reintentar".
- Recuperar contraseña (`sendPasswordResetEmail`).
- Promover/degradar admins desde la pantalla Usuarios.
- Mapa real (Google Maps embebido en web, `react-native-maps` en móvil).

**Medianas**
- **Conversación por pregunta** (hilo de mensajes en vez de una sola respuesta).
- Búsqueda y paginación en preguntas del admin.
- Adjuntar imágenes a las preguntas (Firebase Storage).
- Respuestas predefinidas (plantillas) para el admin.
- Notificaciones push web (Firebase Cloud Messaging).
- Custom Claims de Firebase para el rol admin (más rápido y barato que `get()` en reglas).

**Grandes**
- Asistente con IA que sugiera respuestas al admin a partir de preguntas anteriores y del catálogo de servicios.
- Panel de métricas: tiempo promedio de respuesta, preguntas por servicio, satisfacción (calificación 1–5 por respuesta).
- Multiempresa (cada empresa con su propio espacio).
- Pruebas (Jest + React Native Testing Library) y emulador de Firestore para probar reglas; CI en GitHub Actions.

**Si se quiere retomar la idea de apuestas:** sería un proyecto prácticamente nuevo (eventos, cuotas, saldo,
transacciones atómicas en servidor). Además requiere licencia de juego en el país donde opere, verificación de
edad e identidad (KYC), herramientas de juego responsable y procesadores de pago autorizados. Se recomienda
empezar en modo "puntos sin valor monetario" (predicciones entre amigos) para evitar esas obligaciones.

---

## 6. Despliegue en Vercel

Ya se agregó `vercel.json`:

```json
{
  "framework": null,
  "installCommand": "npm install",
  "buildCommand": "npx expo export --platform web",
  "outputDirectory": "dist",
  "cleanUrls": true
}
```

### Pasos
1. Subir el proyecto a GitHub (sin el archivo `.env`).
2. En vercel.com → **Add New → Project** → importar el repositorio.
3. En **Settings → Environment Variables** agregar las 6 variables `EXPO_PUBLIC_FIREBASE_*` (los mismos valores del `.env`).
4. **Deploy.**
5. En **Firebase Console → Authentication → Settings → Authorized domains**, agregar el dominio `tu-proyecto.vercel.app`.
6. Desplegar reglas, índices y funciones desde la terminal (Vercel **no** hace esto):

```powershell
npx firebase-tools deploy --only firestore:rules,firestore:indexes,functions
```

7. Crear el primer admin: registrarse en la app y, en Firestore, cambiar `users/{uid}.role` a `"admin"`.

> Las variables `EXPO_PUBLIC_*` se incrustan en el JavaScript al compilar: si las cambias en Vercel, hay que **volver a desplegar**.

---

## 7. Manual de uso — Qué SÍ y qué NO hacer

### 7.1 Cliente

| ✅ Debe hacer | ❌ No debe hacer |
|---|---|
| Registrarse con un correo real y una contraseña de al menos 6 caracteres. | Usar la misma contraseña de su banco o correo personal. |
| Escribir un **asunto** corto y una **pregunta** clara antes de enviar. | Enviar la misma pregunta varias veces (todas quedan registradas). |
| Revisar la pestaña **Historial** para ver si su pregunta pasó de *Pendiente* a *Respondida*. | Compartir datos sensibles (contraseñas, números de tarjeta) dentro de una pregunta. |
| Aceptar las notificaciones en el móvil para enterarse de las respuestas. | Esperar notificaciones push en la versión web (no están soportadas). |
| Usar **Contacto** para llamar, escribir o abrir el mapa. | Intentar acceder a rutas de administración: el sistema lo redirige. |
| Cerrar sesión en equipos compartidos (pestaña **Empresa → Cerrar sesión**). | — |

### 7.2 Administrador

| ✅ Debe hacer | ❌ No debe hacer |
|---|---|
| Revisar el **Panel** para ver cuántas preguntas están pendientes. | Compartir su cuenta: todas las respuestas quedan firmadas con su `uid`. |
| En **Preguntas**, filtrar por *Pendientes*, tocar una tarjeta y escribir la respuesta. | Responder sin revisar: **una respuesta no se puede editar** después de enviada. |
| Mantener actualizada la info de **Empresa** (misión, visión, correo, teléfono, dirección). | Dejar vacío el correo de contacto: los clientes no podrán escribir. |
| En **Servicios**, usar nombres de íconos válidos de Ionicons (ej. `build-outline`, `cart-outline`). | Escribir nombres de íconos inventados: el ícono no se mostrará. |
| Confirmar el borrado de un servicio en el diálogo (web o móvil). | Borrar servicios sin revisar: el borrado es permanente. |
| Promover nuevos admins editando `role` en Firestore con cuidado. | Cambiar el rol de usuarios sin necesidad, ni borrar documentos de `users`. |

### 7.3 Desarrollador / mantenimiento

| ✅ Debe hacer | ❌ No debe hacer |
|---|---|
| Copiar `.env.example` a `.env` y llenar los valores antes de `npm start`. | **Subir `.env` a Git** ni pegar claves en el código. |
| Agregar textos nuevos en `constants/strings.ts`. | Escribir textos directamente en las pantallas. |
| Acceder a Firebase solo desde `services/`. | Llamar a Firestore directamente desde un componente. |
| Cambiar permisos en `firestore.rules` y desplegarlos. | Confiar en ocultar botones como "seguridad": la seguridad real está en las reglas. |
| Ejecutar `npx tsc --noEmit` y `npx expo lint` antes de cada commit. | Usar `as any` para silenciar errores de tipo. |
| Probar en web **y** móvil antes de desplegar. | Usar `Alert.alert` directamente: usar `notify()` / `confirmAsync()` de `utils/dialog.ts`. |
| Usar `npx expo install <paquete>` para dependencias nativas. | Usar `npm install` para paquetes de Expo (puede instalar versiones incompatibles). |
| Redesplegar en Vercel después de cambiar variables de entorno. | Abrir las reglas de Firestore (`allow read, write: if true`) "para probar". |

---

## 8. Orden recomendado para terminar el proyecto

1. ~~Seguridad (#1), alertas web (#2) y rutas (#3)~~ ✅ hecho — falta desplegar reglas y función.
3. Persistencia de sesión en móvil (#4) y manejo de errores (#5, #6, #7).
4. Actualizar Cloud Functions a Node 22 (#8) y traducir sus mensajes.
5. Limpiar archivos de plantilla y reescribir el `README.md`.
6. Desplegar en Vercel siguiendo la sección 6.
7. Elegir ideas de la sección 5.
