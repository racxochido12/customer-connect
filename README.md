# Customer Connect

App de atención al cliente para **web, Android e iOS**. Los clientes consultan la información de la empresa,
ven sus servicios, envían preguntas y reciben las respuestas; los administradores responden desde un panel propio.

## Funciones

**Cliente** (`/client`)
- Registro e inicio de sesión con correo y contraseña.
- Información de la empresa: acerca de, misión, visión y contacto.
- Catálogo de servicios.
- Enviar preguntas y ver el historial con su estado (*Pendiente* / *Respondida*).
- Contacto directo: correo, llamada y mapa.
- Notificación push cuando una pregunta recibe respuesta (móvil).

**Administrador** (`/admin`)
- Panel con preguntas pendientes, respondidas y número de usuarios.
- Responder preguntas, con filtros.
- Ver usuarios registrados.
- Editar la información de la empresa.
- Crear, editar y borrar servicios.

## Tecnologías

- [Expo](https://expo.dev) SDK 54 · React Native 0.81 · React 19 · react-native-web
- [Expo Router](https://docs.expo.dev/router/introduction) (rutas por archivos)
- TypeScript (modo estricto)
- [Firebase](https://firebase.google.com): Authentication, Cloud Firestore y Cloud Functions
- expo-notifications (push) y Nodemailer (correo opcional)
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
services/     Acceso a Firebase
functions/    Cloud Functions
utils/        Fechas y diálogos compatibles con web
```

## Créditos

Este proyecto se terminó con la ayuda de **[Claude](https://claude.ai)**, el asistente de IA de
[Anthropic](https://www.anthropic.com), a través de **Claude Code**. Claude revisó el código, encontró y
corrigió los errores críticos (seguridad de las reglas de Firestore, diálogos en la versión web y rutas
duplicadas), preparó la configuración de despliegue en Vercel y redactó el manual de uso.

¡Gracias, Claude! 🤖
