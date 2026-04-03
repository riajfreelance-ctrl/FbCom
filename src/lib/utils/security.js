import crypto from 'crypto';

/**
 * [SECURITY LAYER 0] - Meta Signature Verifier
 * Verifies that the webhook request is indeed from Meta.
 * 
 * @param {string} payload - The raw request body as a string.
 * @param {string} signature - The X-Hub-Signature-256 header value.
 * @param {string} appSecret - Your Meta App Secret.
 * @returns {boolean}
 */
export function verifyMetaSignature(payload, signature, appSecret) {
  if (!signature || !appSecret) {
    console.warn('[SECURITY LAYER 0] Error: Signature or App Secret is missing.');
    return false;
  }

  // Meta signature format: sha256=HEX_DIGEST
  const [algorithm, expectedSignature] = signature.split('=');

  if (algorithm !== 'sha256') {
    console.warn('[SECURITY LAYER 0] Error: Unsupported signature algorithm.');
    return false;
  }

  const hmac = crypto.createHmac('sha256', appSecret);
  const actualSignature = hmac.update(payload).digest('hex');

  return actualSignature === expectedSignature;
}
