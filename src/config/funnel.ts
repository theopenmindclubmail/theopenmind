/**
 * ΚΕΝΤΡΙΚΗ ΡΥΘΜΙΣΗ FUNNEL — The Open Mind Club
 * ---------------------------------------------------------------------------
 * Εδώ ρυθμίζεις όλα τα URLs για το Systeme.io Free Plan, τα 2 τελικά PDFs,
 * τη Λίστα Αναμονής, το Affiliate link και τα Tracking Pixels.
 *
 * ΣΗΜΑΝΤΙΚΟ ΓΙΑ SYSTEME.IO WORKFLOW & TAGS:
 * Οι δωρεάν εγγραφές λαμβάνουν το Tag "GR" (ID: 172061 ή μέσω
 * `process.env.SYSTEME_TAG_ID` σε production) ώστε να ενεργοποιείται αυτόματα
 * το Workflow αποστολής του Free PDF. Το SYSTEME_API_KEY παραμένει αυστηρά στον server.
 */

export type SystemeIntegrationMode = 'auto' | 'form_post' | 'api';

/** 1. Action URL της φόρμας του Systeme.io Free Plan (client-safe direct POST) */
export const SYSTEME_FORM_ACTION_URL = '';

/** 2. URL της σελίδας πληρωμής (Order Form) του Systeme.io για το 17€ Pro Edition */
export const SYSTEME_CHECKOUT_17_URL = 'https://theopenmindclub.systeme.io/pro17';

/** 3. Προεπιλεγμένο Tag ID για το tag "GR" στο Systeme.io (σε production υπερισχύει το process.env.SYSTEME_TAG_ID) */
export const SYSTEME_TAG_ID = 172061;

/** 4. Direct URL λήψης για το «ChatGPT Ads Blueprint | Free Edition» (14 σελίδες, Έκδοση 2.0 για Κινητό, Δεκ. 2026) */
export const FREE_PDF_DOWNLOAD_URL =
  '/assets/aistudio/ChatGPT-Ads-Blueprint-Mobile-Free-Edition_db2c559d.pdf';

/** 5. Διαδρομή ενσωματωμένης σελίδας Λίστας Αναμονής Προτεραιότητας (/waitlist) */
export const WAITING_LIST_URL = '/waitlist';

/**
 * 6. GOOGLE APPS SCRIPT WEBHOOK URL ΓΙΑ ΤΗ ΛΙΣΤΑ ΑΝΑΜΟΝΗΣ (/waitlist)
 * Συνδεδεμένο με το Google Apps Script Web App (/exec) του Google Sheet.
 */
export const GOOGLE_WAITLIST_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwR_j0xpidLjSZ-PORyU3E6QK_o7RJQeqjGMdF-ZQLQAgSpi3tm3SgVv9_75bKUQx7X/exec';

/** 7. Προσωπικό affiliate link του Systeme.io (εργαλείο Landing Pages & Funnels) */
export const SYSTEME_AFFILIATE_URL =
  'https://systeme.io/?sa=sa0010242511e12e398afe9ebbc32cca5fe1569933';

/** 8. Meta Pixel ID (π.χ. '123456789012345' — κενό = ανενεργό) */
export const META_PIXEL_ID = '';

/** 9. OpenAI Pixel ID ('oaiq' — π.χ. 'oai_px_xxxxxxxxxx' — κενό = ανενεργό) */
export const OPENAI_PIXEL_ID = '';

export const FUNNEL_CONFIG = {
  /**
   * 'auto': Χρησιμοποιεί SYSTEME_FORM_ACTION_URL αν έχει συμπληρωθεί,
   *         αλλιώς καλεί το /api/subscribe (με graceful demo mode αν δεν υπάρχει SYSTEME_API_KEY).
   */
  SYSTEME_MODE: 'auto' as SystemeIntegrationMode,
  SYSTEME_FORM_ACTION_URL,
  SYSTEME_CHECKOUT_17_URL,
  SYSTEME_TAG_ID,
  FREE_PDF_DOWNLOAD_URL,
  WAITING_LIST_URL,
  GOOGLE_WAITLIST_WEBHOOK_URL,
  SYSTEME_AFFILIATE_URL,
  META_PIXEL_ID,
  OPENAI_PIXEL_ID,
  BRAND: {
    name: 'The Open Mind Club',
    website: 'https://theopenmind.club',
    contactEmail: 'community@theopenmind.club',
    disclaimer:
      'Ανεξάρτητη εκπαιδευτική πρωτοβουλία. Δεν συνδέεται επίσημα με την OpenAI. Τα εμπορικά σήματα ανήκουν στους αντίστοιχους κατόχους τους.',
  },
} as const;
