export const formatUsd = (n: number) => `$${n.toFixed(2)}`;
export const formatTon = (n: number) => `${n} TON`;

export function formatDate(value: string | Date): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
