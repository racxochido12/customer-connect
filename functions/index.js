const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { defineString } = require('firebase-functions/params');
const { logger } = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

admin.initializeApp();

const smtpHost = defineString('SMTP_HOST', { default: '' });
const smtpPort = defineString('SMTP_PORT', { default: '587' });
const smtpUser = defineString('SMTP_USER', { default: '' });
const smtpPass = defineString('SMTP_PASS', { default: '' });
const mailFrom = defineString('MAIL_FROM', { default: '' });

async function sendExpoPush(expoPushToken, title, body) {
  if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken')) {
    return;
  }
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      to: expoPushToken,
      title,
      body,
      sound: 'default',
      priority: 'high',
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    logger.warn('Expo push failed', { status: res.status, json });
  }
}

async function sendEmailIfConfigured(to, subject, text) {
  const host = smtpHost.value();
  const user = smtpUser.value();
  const pass = smtpPass.value();
  const from = mailFrom.value();
  if (!host || !user || !pass || !from || !to) {
    return;
  }
  const transporter = nodemailer.createTransport({
    host,
    port: Number(smtpPort.value()) || 587,
    secure: false,
    auth: { user, pass },
  });
  await transporter.sendMail({ from, to, subject, text });
}

exports.onQuestionAnswered = onDocumentUpdated(
  {
    document: 'questions/{questionId}',
    region: 'us-central1',
    secrets: [],
  },
  async (event) => {
    const change = event.data;
    if (!change?.before || !change?.after) return;
    const before = change.before.data();
    const after = change.after.data();
    if (!before || !after) return;

    const wasAnswered = before.status === 'answered';
    const isAnswered = after.status === 'answered';
    const hadAnswer = Boolean(before.answer);
    const hasAnswer = Boolean(after.answer);

    if (wasAnswered || !isAnswered || !hasAnswer || hadAnswer) {
      return;
    }

    const userId = after.userId;
    const subjectLine = after.subject || 'Tu pregunta';

    const userSnap = await admin.firestore().doc(`users/${userId}`).get();
    const userData = userSnap.data() || {};
    const expoPushToken = userData.expoPushToken;

    // Never trust the email stored on the question (client-written).
    // Resolve it from Firebase Auth, which only the server can read.
    let userEmail = null;
    try {
      const authUser = await admin.auth().getUser(userId);
      userEmail = authUser.email || null;
    } catch (e) {
      logger.warn('Could not resolve user email', { userId });
    }

    const title = 'Respondimos tu pregunta';
    const body = `Re: ${subjectLine}`;

    try {
      await sendExpoPush(expoPushToken, title, body);
    } catch (e) {
      logger.error('Expo push failed', e);
    }

    try {
      await sendEmailIfConfigured(
        userEmail,
        title,
        `Respondimos tu pregunta "${subjectLine}". Abre la app Customer Connect para leer la respuesta completa.`
      );
    } catch (e) {
      logger.error('Email send failed', e);
    }
  }
);
