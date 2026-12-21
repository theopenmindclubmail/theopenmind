export type BusinessType = 'eshop' | 'online_service' | 'local_business' | 'regulated';
export type PromotionChannel = 'paid_ads' | 'organic_social' | 'referrals';
export type SiteReadiness = 'shopify_woo' | 'simple_site' | 'no_site';
export type PrimaryGoal2027 = 'more_leads' | 'eshop_sales' | 'ai_recommendations';

export interface QuizAnswers {
  businessType?: BusinessType;
  promotionChannel?: PromotionChannel;
  siteReadiness?: SiteReadiness;
  primaryGoal?: PrimaryGoal2027;
}

export interface QuizOption<T extends string> {
  value: T;
  label: string;
  hint: string;
}

export const QUIZ_STEPS = [
  {
    id: 'businessType',
    stepNumber: 1,
    question: 'Τι είδους επιχείρηση έχεις;',
    subtitle: 'Ορίζει την επιλεξιμότητα βάσει των πολιτικών της OpenAI στην Ελλάδα & ΕΕ (Δεκ. 2026).',
    options: [
      {
        value: 'eshop',
        label: 'E-shop / Ηλεκτρονικό Κατάστημα',
        hint: 'Πώληση φυσικών ή ψηφιακών προϊόντων',
      },
      {
        value: 'online_service',
        label: 'Online Υπηρεσίες / Εκπαίδευση / SaaS / B2B',
        hint: 'Συμβουλευτική, B2B υπηρεσίες, μαθήματα ή λογισμικό',
      },
      {
        value: 'local_business',
        label: 'Τοπική Επιχείρηση (π.χ. Τεχνικό, Μεσιτικό, Εστίαση)',
        hint: 'Φυσικό κατάστημα ή παροχή υπηρεσιών σε συγκεκριμένη πόλη',
      },
      {
        value: 'regulated',
        label: 'Ιατρείο / Νομικό / Χρηματοοικονομικό Γραφείο',
        hint: 'Ρυθμιζόμενοι κλάδοι υγείας, δικηγορίας ή επενδύσεων',
      },
    ],
  },
  {
    id: 'promotionChannel',
    stepNumber: 2,
    question: 'Πώς προωθείσαι σήμερα;',
    subtitle: 'Ελέγχουμε αν έχεις ορίσει KPIs (το 63% αποτυγχάνει στο ROI επειδή δεν μετράει σωστά).',
    options: [
      {
        value: 'paid_ads',
        label: 'Meta / Google Ads',
        hint: 'Τρέχεις ήδη διαφημίσεις με pixel και μετρήσιμο κόστος απόκτησης',
      },
      {
        value: 'organic_social',
        label: 'Μόνο Οργανικά Social Media',
        hint: 'Instagram, TikTok, LinkedIn ή Facebook χωρίς πληρωμένη προώθηση',
      },
      {
        value: 'referrals',
        label: 'Συστάσεις / Τίποτα ακόμα',
        hint: 'Κυρίως από στόμα σε στόμα ή νέο ξεκίνημα',
      },
    ],
  },
  {
    id: 'siteReadiness',
    stepNumber: 3,
    question: 'Έχεις ιστοσελίδα με καθαρές τιμές / Product Feed ή δομημένες σελίδες;',
    subtitle: 'Το AI διαβάζει δομημένα δεδομένα, καθαρές προσφορές και JSON-LD — όχι αόριστα κείμενα.',
    options: [
      {
        value: 'shopify_woo',
        label: 'Ναι, σε Shopify / WooCommerce',
        hint: 'Διαθέτεις έτοιμες σελίδες προϊόντων, καλάθι ή XML/JSON feed',
      },
      {
        value: 'simple_site',
        label: 'Έχω απλό site',
        hint: 'Εταιρική παρουσίαση ή σελίδες υπηρεσιών (WordPress, Webflow, κ.λπ.)',
      },
      {
        value: 'no_site',
        label: 'Όχι ακόμα',
        hint: 'Δραστηριοποιείσαι μόνο μέσω social media ή χωρίς ιστοσελίδα',
      },
    ],
  },
  {
    id: 'primaryGoal',
    stepNumber: 4,
    question: 'Ποιος είναι ο Νο1 στόχος σου για το 2027;',
    subtitle: 'Συνδυάζουμε Ads (Free & Go tiers) με Business Hub & Organic GEO (Plus/Pro).',
    options: [
      {
        value: 'more_leads',
        label: 'Περισσότερα Leads / Ραντεβού',
        hint: 'Σταθερή ροή αιτημάτων με ξεκάθαρο KPI κόστους ανά lead',
      },
      {
        value: 'eshop_sales',
        label: 'Αύξηση Πωλήσεων E-shop',
        hint: 'Άμεσες παραγγελίες μέσα από ChatGPT Ads & Product Feeds',
      },
      {
        value: 'ai_recommendations',
        label: 'Να με προτείνει το AI πριν τους άλλους',
        hint: 'Ορατότητα σε Free, Go, Plus & Pro χρήστες πριν γεμίσει η αγορά',
      },
    ],
  },
] as const;

export interface ReadinessEvaluation {
  score: number;
  categoryLabel: string;
  eligibilityBadge: string;
  eligibilityTone: 'high' | 'moderate' | 'restricted';
  headline: string;
  summary: string;
  immediateFocus: string[];
  policyNote: string;
}

export function evaluateReadiness(answers: QuizAnswers): ReadinessEvaluation {
  const business = answers.businessType ?? 'eshop';
  const channel = answers.promotionChannel ?? 'paid_ads';
  const site = answers.siteReadiness ?? 'simple_site';
  const goal = answers.primaryGoal ?? 'more_leads';

  let score = 50;

  if (business === 'eshop') score += 20;
  if (business === 'online_service') score += 18;
  if (business === 'local_business') score += 10;
  if (business === 'regulated') score += 4;

  if (channel === 'paid_ads') score += 10;
  else if (channel === 'organic_social') score += 6;
  else score += 2;

  if (site === 'shopify_woo') score += 12;
  else if (site === 'simple_site') score += 7;
  else score += 0;

  if (business === 'eshop' && goal === 'eshop_sales') score += 2;
  if (business !== 'eshop' && goal === 'ai_recommendations') score += 2;

  score = Math.max(45, Math.min(92, score));

  if (business === 'eshop' || business === 'online_service') {
    const isEshop = business === 'eshop';
    return {
      score,
      categoryLabel: isEshop ? 'E-shop / Ηλεκτρονικό Κατάστημα' : 'Online Υπηρεσίες / B2B / SaaS',
      eligibilityBadge: 'Υψηλή Επιλεξιμότητα · ChatGPT Ads + Business Agents',
      eligibilityTone: 'high',
      headline: isEshop
        ? 'Ο κλάδος σου επιτρέπεται πλήρως στην Ελλάδα — απόφυγε το 33% των «δοκιμών» και στήσε μετρήσιμο σύστημα.'
        : 'Οι online & B2B υπηρεσίες σου είναι πλήρως επιλέξιμες για ChatGPT Ads (ads.openai.com) & Business Agents.',
      summary:
        site === 'shopify_woo'
          ? 'Έχεις ήδη έτοιμη βάση (Shopify/WooCommerce). Ορίζοντας από την αρχή καθαρά KPIs (ώστε να μη χαθείς στο 63% που δεν μετράει απόδοση), μπορείς να τρέξεις ChatGPT Ads στα Free/Go tiers (ελάχιστο €15/ημέρα) και Product Feeds + Organic GEO για τους Plus/Pro.'
          : 'Το μεγαλύτερο λάθος που κολλάει το 33% στα πιλοτικά είναι η έλλειψη KPIs και σωστής σελίδας προορισμού. Ο κλάδος σου επιτρέπεται πλήρως στην Ελλάδα — στήσε πρώτα καθαρή landing page, OpenAI Pixel (__oppref) & Business Hub πριν πατήσεις Launch.',
      immediateFocus: [
        'Ορισμός KPIs & OpenAI Pixel (oaiq + __oppref) ώστε να μετράς πραγματικό ROI από την 1η ημέρα.',
        isEshop
          ? 'Προετοιμασία Product Feed & JSON-LD Schema για WooCommerce / Shopify και Business Agent.'
          : 'Ρύθμιση ChatGPT Business Hub & Sponsored Business Agent («Ask a question») με ελληνικά Guidelines.',
        'Καμπάνια ChatGPT Ads (€15/ημέρα min στην Ευρώπη για Free/Go) + Organic GEO για Plus/Pro χρήστες.',
      ],
      policyNote:
        'Ελλάδα & ΕΕ (Δεκ. 2026): Επιτρεπτός κλάδος στο ads.openai.com · Ελάχιστο €15/ημέρα ανά καμπάνια (Free/Go tiers) · Συμμόρφωση GDPR & EU AI Act.',
    };
  }

  if (business === 'local_business') {
    return {
      score,
      categoryLabel: 'Τοπική Επιχείρηση (Ελλάδα)',
      eligibilityBadge: 'Business Hub + Τοπικό GEO + Meta/IG AI Agents',
      eligibilityTone: 'moderate',
      headline:
        'Κέρδισε άμεσα τοπικούς πελάτες με Business Hub + GEO + Meta/IG AI Agents — χωρίς να «κάψεις» budget.',
      summary:
        'Το 33% των ελληνικών επιχειρήσεων κολλάει σε άσκοπες δοκιμές χωρίς KPIs. Για τοπική επιχείρηση στην Ελλάδα, ο πιο αποδοτικός συνδυασμός τώρα είναι το επίσημο ChatGPT Business Hub Claim + τοπικό GEO (ώστε να σε προτείνει το ChatGPT σε Free, Go, Plus & Pro) μαζί με Meta/Instagram AI Agents για άμεσα ραντεβού.',
      immediateFocus: [
        'ChatGPT Business Hub Claim με ελληνικά στοιχεία, ωράριο, καθαρές τιμές και τοπικό JSON-LD.',
        'Ορισμός μετρήσιμου KPI (κόστος ανά κλεισμένο ραντεβού) πριν από οποιαδήποτε διαφημιστική δαπάνη.',
        'Σύνδεση Meta / Instagram AI Agent για άμεση εξυπηρέτηση τοπικών πελατών 24/7.',
      ],
      policyNote:
        'Ελλάδα & ΕΕ (Δεκ. 2026): Το Business Hub & Organic GEO φέρνουν άμεσα ραντεβού σε όλα τα tiers (Free/Go/Plus/Pro) με μηδενικό κόστος πλατφόρμας.',
    };
  }

  return {
    score,
    categoryLabel: 'Ιατρείο / Νομικό / Χρηματοοικονομικό Γραφείο',
    eligibilityBadge: 'Περιορισμός Ads ΕΕ · Στρατηγική Organic GEO + Business Hub',
    eligibilityTone: 'restricted',
    headline:
      'Προσοχή: Η OpenAI περιορίζει τις πληρωμένες διαφημίσεις στον κλάδο σου στην ΕΕ — μην πετάξεις χρήματα σε απορριφθείσες καμπάνιες.',
    summary:
      'Βάσει των ευρωπαϊκών πολιτικών της OpenAI (Δεκέμβριος 2026) για Ιατρικά, Νομικά και Χρηματοοικονομικά, οι πληρωμένες διαφημίσεις στο ChatGPT υπόκεινται σε αυστηρούς περιορισμούς/αποκλεισμό. Αντί να κολλήσεις σε απορρίψεις και δοκιμές, η κερδοφόρα οδός είναι: Organic GEO + ChatGPT Business Hub + Meta Click-to-WhatsApp AI.',
    immediateFocus: [
      'Organic GEO (άρθρα αυθεντίας & FAQPage JSON-LD) ώστε το ChatGPT να σε παραθέτει ως αξιόπιστη πηγή.',
      'Επίσημο Business Hub Claim με πλήρη συμμόρφωση GDPR & EU AI Act (Δεκ. 2026) χωρίς απαγορευμένους ισχυρισμούς.',
      'Meta Click-to-WhatsApp AI ροή με ξεκάθαρα KPIs προεπιλογής ραντεβού.',
    ],
    policyNote:
      'Ελλάδα & ΕΕ (Δεκ. 2026): Αποφυγή απορριφθέντων ChatGPT Ads · 100% εστίαση σε Organic GEO, Business Hub & συμμόρφωση GDPR / EU AI Act.',
  };
}
