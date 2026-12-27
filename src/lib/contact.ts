const COUNTRY_CODE = '91';
const LOCAL_LENGTH = 10;

/** WhatsApp links need the country code; a plain 10-digit number is taken as Indian. */
export function whatsappUrl(number: string, message?: string): string {
  const digits = number.replace(/\D/g, '').replace(/^0+/, '');
  const full = digits.length === LOCAL_LENGTH ? COUNTRY_CODE + digits : digits;
  return `https://wa.me/${full}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function instagramUrl(name: string): string {
  return `https://www.instagram.com/${name.replace(/^@/, '')}/`;
}
