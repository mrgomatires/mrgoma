import type { DocumentRecord } from '@/repositories/tiresRepository';

type Place = Pick<
  DocumentRecord,
  | 'VaultName' // the store
  | 'Location' // the shelf inside it
>;

/**
 * Where a tire sits, the way a seller needs to find it: the store, then the
 * shelf inside that store (`Location`, see `026`). A dashboard cart line
 * carries this, so the WhatsApp quote says it too (063).
 *
 * Seller-only. The shop never builds cart lines from this.
 */
export function stockPlace(row: Place): string | undefined {
  const store = String(row.VaultName ?? '').trim();
  const shelf = String(row.Location ?? '').trim();
  const parts = [store && `Store: ${store}`, shelf && `Location: ${shelf}`].filter(Boolean);
  return parts.length > 0 ? parts.join(' | ') : undefined;
}

/** `Price` arrives as a number or a numeric string; anything else is no price. */
export function rowPrice(row: Pick<DocumentRecord, 'Price'>): number {
  const n = typeof row.Price === 'string' ? parseFloat(row.Price) : Number(row.Price);
  return Number.isFinite(n) && n > 0 ? n : 0;
}
