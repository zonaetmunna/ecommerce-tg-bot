import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export interface PaymentIntent {
  address: string;
  amountTon: number;
  comment: string;
}

/** Convert a USD price to a TON amount using the configured (MVP: fixed) rate. */
export function usdToTon(usd: number): number {
  const rate = env.TON_USD_RATE || 1;
  return Math.round((usd / rate) * 1e4) / 1e4; // 4 dp
}

/** Build the payment target for an order (address + amount + unique memo). */
export function createPaymentIntent(totalUsd: number): PaymentIntent {
  const comment = `ZONAET-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  return {
    address: env.TON_WALLET_ADDRESS,
    amountTon: usdToTon(totalUsd),
    comment,
  };
}

export interface VerifyResult {
  paid: boolean;
  txHash?: string;
  reason?: string;
}

/**
 * Verify that a TON payment matching (our address, amount, comment) has arrived.
 *
 * MVP implementation queries toncenter for recent inbound transactions and looks
 * for one whose message comment equals `comment` and whose value covers `amountTon`.
 * Tune the parsing to your chosen TON API. Returns {paid:false} when not yet found
 * or when TON isn't configured (so the flow degrades gracefully in dev).
 *
 * TODO(phase-3): move to a background poller / webhook and add tolerance for fees.
 */
export async function verifyTonPayment(
  amountTon: number,
  comment: string,
): Promise<VerifyResult> {
  if (!env.TON_WALLET_ADDRESS || !env.TON_API_KEY) {
    return { paid: false, reason: 'ton_not_configured' };
  }
  try {
    const url = new URL(`${env.TON_API_BASE}/getTransactions`);
    url.searchParams.set('address', env.TON_WALLET_ADDRESS);
    url.searchParams.set('limit', '50');
    url.searchParams.set('api_key', env.TON_API_KEY);

    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { paid: false, reason: `ton_api_${res.status}` };
    const data = (await res.json()) as { result?: TonTx[] };

    const nanoNeeded = BigInt(Math.floor(amountTon * 1e9));
    for (const tx of data.result ?? []) {
      const msg = tx.in_msg;
      if (!msg) continue;
      const txComment = msg.message ?? msg.comment ?? '';
      if (txComment !== comment) continue;
      const value = BigInt(msg.value ?? '0');
      if (value >= nanoNeeded) {
        return { paid: true, txHash: tx.transaction_id?.hash };
      }
    }
    return { paid: false, reason: 'not_found_yet' };
  } catch (err) {
    logger.error('verifyTonPayment failed', err);
    return { paid: false, reason: 'ton_error' };
  }
}

interface TonTx {
  transaction_id?: { hash?: string };
  in_msg?: { value?: string; message?: string; comment?: string };
}
