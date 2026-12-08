# Customer Connect

App de atención al cliente para **web, Android e iOS**. Los clientes consultan la información de la empresa,
ven sus servicios, envían preguntas y reciben las respuestas; los administradores responden desde un panel propio.

## Funciones

**Cliente** (`/client`)
- Registro e inicio de sesión con correo y contraseña, con recuperación de contraseña.
- Información de la empresa: acerca de, misión, visión y contacto.
- Catálogo de servicios.
- Enviar preguntas y ver el historial con su estado (*Pendiente* / *Respondida*).
- Contacto directo: correo, llamada y mapa (Google Maps incrustado en web).
- Notificación push cuando una pregunta recibe respuesta (móvil).

**Administrador** (`/admin`)
- Panel con preguntas pendientes, respondidas y número de usuarios.
- Buscar, filtrar y responder preguntas.
- Buscar usuarios y darles o quitarles el rol de administrador.
- Editar la información de la empresa.
- Crear, editar y borrar servicios.

## Tecnologías

- [Expo](https://expo.dev) SDK 54 · React Native 0.81 · React 19 · react-native-web
- [Expo Router](https://docs.expo.dev/router/introduction) (rutas por archivos)
- TypeScript (modo estricto)
- [Firebase](https://firebase.google.com): Authentication, Cloud Firestore y Cloud Functions
- expo-notifications (push) y Nodemailer (correo opcional)
- Pruebas de reglas con el emulador de Firestore y CI en GitHub Actions
- [Vercel](https://vercel.com) para la versión web

## Empezar

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Copiar `.env.example` a `.env` y llenar los datos de tu proyecto de Firebase
   (*Configuración del proyecto → Tus apps*).

3. Iniciar la app:

   ```bash
   npx expo start
   ```

   Presiona `w` para web, o abre el proyecto en Expo Go / un emulador.

4. Desplegar reglas, índices y funciones de Firebase:

   ```bash
   npx firebase-tools deploy --only firestore:rules,firestore:indexes,functions
   ```

5. Crear el primer administrador: regístrate en la app y, en Firestore, cambia `users/{uid}.role` a `"admin"`.
   Los siguientes se crean desde la pantalla **Usuarios**.

## Comprobaciones

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run test:rules  # Pruebas de firestore.rules (necesita Java 11+)
npm run check       # Las tres anteriores
npm run build:web   # Build estático para Vercel
```

GitHub Actions ejecuta todo esto en cada push a `main` y en cada pull request.

## Despliegue en Vercel

El proyecto incluye `vercel.json`. Importa el repositorio en Vercel, agrega las variables
`EXPO_PUBLIC_FIREBASE_*` en *Settings → Environment Variables* y despliega. Después añade el dominio
`.vercel.app` en *Firebase → Authentication → Settings → Authorized domains*.

## Documentación

Consulta [MANUAL.md](MANUAL.md) para la revisión técnica completa, errores conocidos, ideas a futuro y el
manual de uso con lo que se debe y no se debe hacer para clientes, administradores y desarrolladores.

## Estructura

```
app/          Pantallas (auth, client, admin)
components/   Componentes de interfaz reutilizables
constants/    Textos (español) y tema de colores
contexts/     Sesión y perfil del usuario
hooks/        Sesión y suscripciones en tiempo real con reintento
services/     Acceso a Firebase
functions/    Cloud Functions
tests/        Pruebas de las reglas de Firestore
utils/        Fechas, íconos y diálogos compatibles con web
```

## Créditos

Este proyecto se terminó con la ayuda de **[Claude](https://claude.ai)**, el asistente de IA de
[Anthropic](https://www.anthropic.com), a través de **Claude Code**. Claude revisó el código, encontró y
corrigió todos los errores encontrados (seguridad de las reglas de Firestore, diálogos en la versión web,
rutas duplicadas, sesión persistente en móvil y manejo de errores), implementó nuevas funciones (recuperar
contraseña, gestión de administradores, mapa, búsqueda), añadió pruebas automáticas y CI, preparó el despliegue
en Vercel y redactó el manual de uso.

¡Gracias, Claude! 🤖
