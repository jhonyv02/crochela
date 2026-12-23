export interface LatamTestimonial {
  id: string;
  name: string;
  location: string;
  quote: string;
  sourceLabel?: string; // e.g. 'WhatsApp' | 'Instagram' | 'Hotmart'
  screenshotUrl?: string; // optional path under /public
  translatedFromPortuguese?: boolean;
}

/**
 * Add only real, verified customer testimonials here (WhatsApp, Instagram, or Hotmart).
 * When this array has one or more items, LatamConversionQuiz renders them automatically
 * inside the social proof section right below the offer card.
 */
export const LATAM_TESTIMONIALS: LatamTestimonial[] = [];
