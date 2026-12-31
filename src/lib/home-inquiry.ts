export interface ProjectInquiry {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  needs: string[];
  message: string;
  timeline: string;
  company_website: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ProjectInquiry, string>>;
}

export const MAX_MESSAGE_LENGTH = 2000;
export const MIN_MESSAGE_LENGTH = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function toggleNeedSelection(currentNeeds: string[], option: string): string[] {
  if (currentNeeds.includes(option)) {
    return currentNeeds.filter((item) => item !== option);
  }
  return [...currentNeeds, option];
}

export function validateHomeInquiry(input: ProjectInquiry): InquiryValidationResult {
  const errors: Partial<Record<keyof ProjectInquiry, string>> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 100) {
    errors.name = "Please enter your name.";
  }
  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (phone && !/^[+\d\s\-()]{7,20}$/.test(phone)) {
    errors.phone = "Please enter a valid phone or WhatsApp number.";
  }
  if (message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Please share a brief note about your project (at least ${MIN_MESSAGE_LENGTH} characters).`;
  } else if (input.message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Please keep your message within ${MAX_MESSAGE_LENGTH} characters.`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function calculateReadProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number,
): number {
  const scrollable = Math.max(scrollHeight - innerHeight, 1);
  return Math.min(Math.max(scrollY / scrollable, 0), 1);
}
