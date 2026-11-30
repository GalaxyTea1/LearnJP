import { isAndroidApp } from '../services/platform';

// Public details about the site, shown on the About and Privacy pages and in the footer.
export const contactEmail = 'trongdv1999@gmail.com';
// Support page (Buy Me a Coffee, Ko-fi…) and/or a bank or e-wallet QR image in frontend/public.
// The support links stay hidden while both are empty, and always in the Play Store app
// (Google Play payment policy).
export const donateUrl = '';
export const donateQr = '/donate-qr.png';
export const supportEnabled = Boolean(donateUrl || donateQr) && !isAndroidApp;
export const policyUpdated = '17/11/2026';
