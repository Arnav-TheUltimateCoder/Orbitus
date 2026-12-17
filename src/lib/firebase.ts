import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult,
  UserCredential
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase safely for SSR/Next.js
export const firebaseApp =
  firebaseConfig.apiKey
    ? getApps().length > 0
      ? getApp()
      : initializeApp(firebaseConfig)
    : null;
export const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : (null as any);

/**
 * Initializes invisible reCAPTCHA on the provided container element ID
 */
export function setupRecaptcha(containerId: string): RecaptchaVerifier {
  if (typeof window === "undefined") {
    throw new Error("reCAPTCHA can only be initialized in the browser.");
  }

  // Clear any existing recaptcha verifier widget on window if needed
  if ((window as any).recaptchaVerifier) {
    try {
      (window as any).recaptchaVerifier.clear();
    } catch {
      // ignore
    }
  }

  const verifier = new RecaptchaVerifier(firebaseAuth, containerId, {
    size: "invisible",
    callback: () => {
      // reCAPTCHA solved automatically
    },
    "expired-callback": () => {
      // Reset reCAPTCHA if expired
    }
  });

  (window as any).recaptchaVerifier = verifier;
  return verifier;
}

/**
 * Sends SMS OTP to the given phone number (+91...) using Firebase Phone Auth
 */
export async function sendPhoneOtp(phoneNumber: string, appVerifier: RecaptchaVerifier): Promise<ConfirmationResult> {
  return await signInWithPhoneNumber(firebaseAuth, phoneNumber, appVerifier);
}

/**
 * Verifies the 6-digit SMS OTP code
 */
export async function verifyPhoneOtp(confirmationResult: ConfirmationResult, otpCode: string): Promise<UserCredential> {
  return await confirmationResult.confirm(otpCode);
}
