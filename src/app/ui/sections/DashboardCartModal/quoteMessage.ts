import type { CartItem } from '@/app/context/CartContext';

/**
 * The text a seller sends through WhatsApp from the dashboard cart. Each line
 * ends with the item's `condition`, which for a dashboard line is where the tire
 * sits — store and shelf (063). A tire with no price in the inventory (price 0)
 * gets no price rather than `$0.00`.
 */
export function quoteMessage(items: CartItem[], date: string): string {
  return [
    'Tire Quote Request',
    `Date: ${date}`,
    '',
    'Selected tires:',
    ...items.map(item => {
      const price = item.price > 0 ? ` — $${item.price.toFixed(2)}` : '';
      const place = item.condition ? ` | ${item.condition}` : '';
      const ref = item.code ? `Code: ${item.code}` : `ID: ${item.id}`;
      return `• ${item.name} (${ref}) x${item.quantity}${price}${place}`;
    }),
    '',
  ].join('\n');
}
