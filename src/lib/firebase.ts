import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult,
  UserCredential
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCv_e294QjJIcPxMIIObKHYV3nUAQlG7Ys",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "orbitus-7cfd4.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "orbitus-7cfd4",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "orbitus-7cfd4.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "124318616459",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:124318616459:web:040f7fb5dea250563abd8e",
  measurementId: "G-D9D1YTK1JS"
};

// Initialize Firebase safely for SSR/Next.js
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);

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
