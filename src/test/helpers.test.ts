import { describe, expect, it } from 'vitest';
import { canTextSize } from '@/lib/canText';
import { instagramUrl, whatsappUrl } from '@/lib/contact';
import { clearWhiteEdges } from '@/lib/photo';

describe('name on the can', () => {
  it('shrinks as the text gets longer, never below the readable minimum', () => {
    const sizes = ['Asha', 'Priya & Arjun', 'Happy 25th Anniversary Meera & Raj', 'x'.repeat(60)].map((t) => canTextSize(t, 3));
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
    expect(sizes[3]).toBe(5.5);
  });
});

describe('contact links', () => {
  it('adds the Indian country code to a plain number', () => {
    expect(whatsappUrl('98765 43210')).toBe('https://wa.me/919876543210');
    expect(whatsappUrl('+91 98765-43210', 'Hi & hello')).toBe('https://wa.me/919876543210?text=Hi%20%26%20hello');
    expect(instagramUrl('@huskysips')).toBe('https://www.instagram.com/huskysips/');
  });
});

describe('logo background', () => {
  it('clears white around the artwork but keeps white inside it', () => {
    // 5×5: white edge, a blue ring, one white pixel in the middle.
    const px = (x: number, y: number) => (x === 0 || y === 0 || x === 4 || y === 4 || (x === 2 && y === 2) ? [255, 255, 255, 255] : [20, 80, 200, 255]);
    const data = new Uint8ClampedArray(Array.from({ length: 25 }, (_, i) => px(i % 5, Math.floor(i / 5))).flat());
    clearWhiteEdges(data, 5, 5);
    const alpha = (x: number, y: number) => data[(y * 5 + x) * 4 + 3];
    expect([alpha(0, 0), alpha(4, 2), alpha(1, 1), alpha(2, 2)]).toEqual([0, 0, 255, 255]);
  });
});
