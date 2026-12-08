/**
 * Field length limits. Keep in sync with firestore.rules (validQuestion / validService / validCompany).
 */
export const LIMITS = {
  questionSubject: 120,
  questionBody: 2000,
  answer: 4000,
  serviceTitle: 80,
  serviceDescription: 1000,
  serviceIcon: 60,
  companyText: 2000,
  companyShort: 200,
} as const;
