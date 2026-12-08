/**
 * Centralized UI copy. Default locale is Latin American Spanish.
 * Add locales under STRINGS_BY_LOCALE and switch DEFAULT_LOCALE when enabling i18n.
 */
export type Locale = 'es';

export const DEFAULT_LOCALE: Locale = 'es';

const es = {
  common: {
    loading: 'Cargando...',
    error: 'Error',
    validation: 'Validación',
    saved: 'Guardado',
    sent: 'Enviado',
    brandName: 'Customer Connect',
    goHome: 'Ir al inicio',
    screenNotFound: 'Esta pantalla no existe.',
    firebaseConfigHint:
      'Configura EXPO_PUBLIC_FIREBASE_* en .env (consulta .env.example).',
    authContextError: 'useAuthContext debe usarse dentro de AuthProvider',
    retry: 'Reintentar',
    loadError: 'No se pudo cargar la información.',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    charCount: (n: number, max: number) => `${n}/${max}`,
  },
  auth: {
    signInSubtitle: 'Inicia sesión para continuar',
    signIn: 'Iniciar sesión',
    signOut: 'Cerrar sesión',
    register: 'Crear cuenta',
    registerSubtitle:
      'Los clientes pueden hacer preguntas y seguir las respuestas.',
    noAccount: '¿No tienes cuenta?',
    hasAccount: '¿Ya tienes cuenta?',
    email: 'Correo electrónico',
    password: 'Contraseña',
    name: 'Nombre',
    createAccountTitle: 'Crear cuenta',
    passwordMinLength: 'La contraseña debe tener al menos 6 caracteres.',
    enterEmailAndPassword: 'Ingresa tu correo y tu contraseña.',
    forgotPassword: '¿Olvidaste tu contraseña?',
    resetEnterEmail: 'Escribe tu correo arriba y vuelve a tocar "¿Olvidaste tu contraseña?".',
    resetSentTitle: 'Revisa tu correo',
    resetSent: 'Si existe una cuenta con ese correo, te enviamos un enlace para restablecer la contraseña.',
  },
  client: {
    tabCompany: 'Empresa',
    tabServices: 'Servicios',
    tabAsk: 'Hacer pregunta',
    tabHistory: 'Historial',
    tabContact: 'Contacto',
    loadingCompany: 'Cargando información de la empresa…',
    loadingServices: 'Cargando servicios…',
    servicesTitle: 'Nuestros servicios',
    servicesEmpty: 'Aún no hay servicios publicados.',
    contactHint: 'Encuentra aquí nuestra información para contactarnos.',
    mapTitle: 'Ubicación',
    mapNoAddress: 'La empresa aún no ha publicado su dirección.',
    sendEmail: 'Enviar correo',
    callPhone: 'Llamar',
    openMap: 'Abrir mapa',
    aboutUs: 'Sobre nosotros',
    sectionAbout: 'Acerca de',
    sectionMission: 'Misión',
    sectionVision: 'Visión',
    contact: 'Contacto',
    contactEmailLabel: 'Correo',
    contactPhoneLabel: 'Teléfono',
    contactAddressLabel: 'Dirección',
    askLead:
      'Haz una pregunta y nuestro equipo te responderá. Puedes ver las respuestas en Historial.',
    subject: 'Asunto',
    yourQuestion: 'Tu pregunta',
    submitQuestion: 'Enviar pregunta',
    loadingQuestions: 'Cargando tus preguntas…',
    historyEmpty: 'Aún no hay preguntas. Usa Hacer pregunta para enviar una.',
    yourQuestions: 'Tus preguntas',
    response: 'Respuesta',
    missingUserEmail: 'Falta el correo del usuario.',
    enterSubjectAndQuestion: 'Ingresa un asunto y tu pregunta.',
    questionSubmitted:
      'Tu pregunta se envió correctamente. Te notificaremos cuando haya una respuesta.',
    couldNotSubmit: 'No se pudo enviar la pregunta',
    subjectTooLong: 'El asunto es demasiado largo.',
    bodyTooLong: 'La pregunta es demasiado larga.',
  },
  admin: {
    tabDashboard: 'Panel',
    tabQuestions: 'Preguntas',
    tabUsers: 'Usuarios',
    tabCompany: 'Empresa',
    tabServices: 'Servicios',
    loadingDashboard: 'Cargando el panel…',
    dashboardTitle: 'Panel de administración',
    dashboardSubtitle:
      'Supervisa las preguntas, gestiona usuarios y mantén actualizada la información de la empresa.',
    statPending: 'Pendientes',
    statAnswered: 'Respondidas',
    statUsers: 'Usuarios',
    statEllipsis: '…',
    loadingUsers: 'Cargando usuarios…',
    registeredUsers: 'Usuarios registrados',
    promoteAdminHint:
      'Puedes convertir a un cliente en administrador, o quitarle el rol. No puedes cambiar tu propio rol.',
    makeAdmin: 'Hacer administrador',
    makeClient: 'Quitar administrador',
    you: '(tú)',
    roleChangeTitle: 'Cambiar rol',
    roleChangeToAdmin: (email: string) =>
      `${email} podrá responder preguntas y editar la empresa, los servicios y los roles. ¿Continuar?`,
    roleChangeToClient: (email: string) => `${email} dejará de ser administrador. ¿Continuar?`,
    roleChanged: 'Rol actualizado.',
    searchUsers: 'Buscar por correo o nombre',
    usersEmpty: 'No hay usuarios que coincidan.',
    companyInfoTitle: 'Información de la empresa',
    companyInfoHint: 'Este contenido lo ven los clientes en la pestaña Empresa.',
    contactEmailField: 'Correo de contacto',
    contactPhoneField: 'Teléfono de contacto',
    addressField: 'Dirección',
    saveChanges: 'Guardar cambios',
    companySaved: 'Información de la empresa actualizada.',
    loadingCompany: 'Cargando información de la empresa…',
    allQuestions: 'Todas las preguntas',
    filterAll: 'Todas',
    filterPending: 'Pendientes',
    filterAnswered: 'Respondidas',
    loadingQuestions: 'Cargando preguntas…',
    searchQuestions: 'Buscar por asunto, texto o correo',
    questionsEmpty: 'No hay preguntas que coincidan.',
    answerSent: 'Respuesta enviada.',
    answerEmpty: 'Escribe una respuesta antes de enviar.',
    answerIrreversible: 'Una vez enviada, la respuesta no se puede editar.',
    answer: 'Respuesta',
    respond: 'Responder',
    yourReply: 'Tu respuesta',
    sendAnswer: 'Enviar respuesta',
    aboutField: 'Acerca de',
    missionField: 'Misión',
    visionField: 'Visión',
    loadingServices: 'Cargando servicios…',
    servicesPanelTitle: 'Administrar servicios',
    servicesManageHint:
      'Crea, edita y elimina servicios. Los clientes verán esta información en la pestaña Servicios.',
    servicesEmpty: 'Aún no hay servicios creados.',
    createServiceTitle: 'Nuevo servicio',
    editServiceTitle: 'Editar servicio',
    serviceTitleField: 'Título',
    serviceDescriptionField: 'Descripción',
    serviceIconField: 'Icono (Ionicons)',
    saveService: 'Guardar servicio',
    cancelEdit: 'Cancelar',
    deleteService: 'Eliminar servicio',
    deleteServiceConfirmTitle: 'Confirmar eliminación',
    deleteServiceConfirmMessage: '¿Seguro que quieres eliminar este servicio?',
    serviceSaved: 'Servicio guardado correctamente.',
    serviceDeleted: 'Servicio eliminado correctamente.',
    enterTitleAndDescription: 'Ingresa un título y una descripción.',
    servicesListTitle: 'Servicios disponibles',
    serviceIconPlaceholder: 'Ej: build-outline',
    invalidIcon: 'Ese nombre de icono no existe en Ionicons; el servicio se mostrará sin icono.',
    invalidContactEmail: 'El correo de contacto no es válido.',
  },
  roles: {
    client: 'Cliente',
    admin: 'Administrador',
  },
  questionStatus: {
    pending: 'Pendiente',
    answered: 'Respondida',
  },
  errors: {
    generic: 'Ocurrió un error. Intenta de nuevo.',
    firestore: {
      'permission-denied': 'No tienes permiso para realizar esta acción.',
      unavailable: 'El servicio no está disponible. Intenta de nuevo más tarde.',
    } as Record<string, string>,
    firebaseAuth: {
      'auth/invalid-email': 'El correo electrónico no es válido.',
      'auth/user-disabled': 'Esta cuenta fue deshabilitada.',
      'auth/user-not-found': 'No hay una cuenta con estos datos.',
      'auth/wrong-password': 'La contraseña es incorrecta.',
      'auth/invalid-credential': 'Correo o contraseña incorrectos.',
      'auth/email-already-in-use': 'Este correo ya está registrado.',
      'auth/weak-password': 'La contraseña es demasiado débil.',
      'auth/network-request-failed': 'Error de red. Comprueba tu conexión.',
      'auth/too-many-requests': 'Demasiados intentos. Espera un momento e intenta de nuevo.',
      'auth/operation-not-allowed': 'Este método de acceso no está habilitado.',
      'auth/requires-recent-login': 'Vuelve a iniciar sesión para continuar.',
    } as Record<string, string>,
  },
  defaults: {
    companyAbout: 'Cuéntales a tus clientes sobre tu empresa.',
    companyMission: 'La misión de tu empresa.',
    companyVision: 'La visión de tu empresa.',
    companyEmail: 'hola@ejemplo.com',
  },
} as const;

export const STRINGS_BY_LOCALE: Record<Locale, typeof es> = {
  es,
};

export const STRINGS = STRINGS_BY_LOCALE[DEFAULT_LOCALE];

export function getStrings(locale: Locale = DEFAULT_LOCALE): typeof es {
  return STRINGS_BY_LOCALE[locale];
}

export function questionStatusLabel(status: string): string {
  if (status === 'pending') return STRINGS.questionStatus.pending;
  if (status === 'answered') return STRINGS.questionStatus.answered;
  return status;
}

export function roleLabel(role: string): string {
  if (role === 'admin') return STRINGS.roles.admin;
  if (role === 'client') return STRINGS.roles.client;
  return role;
}

export function formatAuthError(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code: string }).code);
    const authMapped = STRINGS.errors.firebaseAuth[code];
    if (authMapped) return authMapped;
    const fsMapped = STRINGS.errors.firestore[code];
    if (fsMapped) return fsMapped;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return STRINGS.errors.generic;
}
