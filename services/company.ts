import { STRINGS } from '@/constants/strings';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';
import { db } from '@/services/firebase';
import type { CompanyInfo } from '@/types/models';

const DOC_PATH = 'company_info';
const DOC_ID = 'settings';

const defaultInfo: CompanyInfo = {
  about: STRINGS.defaults.companyAbout,
  mission: STRINGS.defaults.companyMission,
  vision: STRINGS.defaults.companyVision,
  contactEmail: STRINGS.defaults.companyEmail,
  contactPhone: '',
  address: '',
};

export async function getCompanyInfo(): Promise<CompanyInfo> {
  const ref = doc(db, DOC_PATH, DOC_ID);
  const snap = await getDoc(ref);
  if (!snap.exists()) return defaultInfo;
  return { ...defaultInfo, ...(snap.data() as CompanyInfo) };
}

export function subscribeCompanyInfo(
  onData: (info: CompanyInfo) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  const ref = doc(db, DOC_PATH, DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(defaultInfo);
        return;
      }
      onData({ ...defaultInfo, ...(snap.data() as CompanyInfo) });
    },
    (err) => onError?.(err as Error)
  );
}

export async function saveCompanyInfo(info: CompanyInfo): Promise<void> {
  const ref = doc(db, DOC_PATH, DOC_ID);
  await setDoc(
    ref,
    {
      ...info,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
