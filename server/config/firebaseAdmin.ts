import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

const isPlaceholder =
  !firebaseConfig?.projectId ||
  firebaseConfig.projectId === 'remixed-project-id';

const adminApp = isPlaceholder
  ? null
  : getApps().length > 0
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });

export const adminAuth = adminApp ? getAuth(adminApp) : null;
export const ADMIN_BOOTSTRAP_EMAIL = 'nithyasri5389@gmail.com';
