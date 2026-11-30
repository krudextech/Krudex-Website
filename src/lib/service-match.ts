/**
 * Maps a plain-words project idea to the services in the contact form, by
 * keyword matching in the browser. Shared by the contact page's idea helper
 * and the chat assistant.
 */

export const SERVICE_OPTIONS = [
  'Web platform',
  'Mobile app',
  'AI integration',
  'UI/UX design',
  'Google Ads',
  'Digital marketing',
  'Student training',
  'Not sure yet',
];

const RULES: Array<{ service: string; words: string[] }> = [
  { service: 'Web platform', words: ['website', 'web', 'saas', 'portal', 'dashboard', 'platform', 'crm', 'erp', 'booking', 'ecommerce', 'e commerce', 'store', 'shop', 'marketplace', 'admin', 'software', 'tool'] },
  { service: 'Mobile app', words: ['app', 'apps', 'mobile', 'android', 'ios', 'iphone', 'phone', 'play store', 'app store'] },
  { service: 'AI integration', words: ['ai', 'chatbot', 'chat bot', 'gpt', 'llm', 'machine learning', 'ml', 'automation', 'automate', 'recommendation', 'vision', 'predict', 'assistant'] },
  { service: 'UI/UX design', words: ['design', 'ui', 'ux', 'logo', 'brand', 'branding', 'figma', 'prototype', 'redesign', 'look', 'identity', 'pitch deck'] },
  { service: 'Google Ads', words: ['google ads', 'ads', 'adwords', 'ppc', 'paid', 'campaign', 'leads'] },
  { service: 'Digital marketing', words: ['marketing', 'seo', 'social', 'instagram', 'facebook', 'linkedin', 'content', 'traffic', 'grow', 'growth', 'customers', 'sales', 'email marketing'] },
  { service: 'Student training', words: ['student', 'students', 'learn', 'learning', 'course', 'training', 'internship', 'college', 'teach', 'career'] },
];

export function suggestServices(idea: string): string[] {
  const text = ` ${idea.toLowerCase().replace(/[^a-z0-9+ ]+/g, ' ').replace(/ +/g, ' ')} `;
  return RULES.filter((r) => r.words.some((w) => text.includes(` ${w} `) || text.includes(` ${w}s `))).map((r) => r.service);
}

/** Contact link that preselects services in the form. */
export function contactHref(services: string[]) {
  return services.length ? `/contact?services=${encodeURIComponent(services.join(','))}` : '/contact';
}
