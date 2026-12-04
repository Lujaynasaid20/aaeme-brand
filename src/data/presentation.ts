import { products, type Product } from './products.ts';

export const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
const paths: Record<string, string> = {
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  heart: '<path d="M20.5 5.5a5 5 0 0 0-7.1 0L12 6.9l-1.4-1.4a5 5 0 0 0-7.1 7.1L12 21l8.5-8.4a5 5 0 0 0 0-7.1Z"/>',
  bag: '<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
};
export function icon(name: string) {
  return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.plus}</svg>`;
}
export function photo(product: Product & { photoIndex?: number; imageData?: string }, extraClass = '') {
  if(product.imageData && /^data:image\/(png|jpeg|webp|gif);base64,/.test(product.imageData)) return `<img class="product-photo uploaded-photo ${extraClass}" src="${escapeHtml(product.imageData)}" alt="${escapeHtml(product.name)}" width="600" height="600" loading="lazy">`;
  const i = product.photoIndex ?? Math.max(0,products.findIndex(p => p.id === product.id));
  return `<span class="product-photo ${extraClass}" role="img" aria-label="Illustration of ${escapeHtml(product.name)}" style="--photo-x:${(i % 4) * 100 / 3}%;--photo-y:${i < 4 ? 0 : 100}%"></span>`;
}

export const moods: Record<string, { label: string; copy: string; ids: string[] }> = {
  everyday: { label: 'Your everyday edit', copy: 'Easy layers. A touch of gold. Your kind of day.', ids: ['linen-shirt', 'gold-hoops', 'lip-color'] },
  evening: { label: 'Your after-hours edit', copy: 'A simple silhouette. Golden details. All you.', ids: ['evening-dress', 'layered-necklace', 'lip-color'] },
  glow: { label: 'Your daily-glow edit', copy: 'Soft color, a daily ritual, a little golden hour.', ids: ['daily-serum', 'lip-color', 'gold-hoops'] }
};
export function moodBoard(key = 'everyday') {
  return moods[key].ids.map((id, i) => {
    const p = products.find(p => p.id === id);
    return `<button class="mood-piece mood-piece-${i}" data-product="${id}">${photo(p!)}<span class="mood-piece-label"><strong>${p!.name}</strong><span>${money(p!.price)}</span></span></button>`;
  }).join('');
}
