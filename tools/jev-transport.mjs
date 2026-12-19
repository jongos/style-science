// Credentials are closure-local. Never persist headers, raw responses or exceptions.
export const jevEndpoint = 'https://api.typesafe.ai/v1/systemone';
export const maxRequestBytes = 64000;

export function createJevTransport(apiKey, fetchImpl = globalThis.fetch) {
  if (typeof apiKey !== 'string' || !apiKey.trim() || apiKey.length > 4096 || /\s/.test(apiKey)) throw Error('Missing or invalid TYPESAFE_API_KEY');
  return async (request, signal) => {
    const body = JSON.stringify(request);
    if (Buffer.byteLength(body) > maxRequestBytes) throw Error('request-too-large');
    try {
      const response = await fetchImpl(jevEndpoint, { method: 'POST', redirect: 'error',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body,
        signal: AbortSignal.any([AbortSignal.timeout(30000), ...(signal ? [signal] : [])]) });
      if (!response.ok) {
        await response.body?.cancel();
        throw Error(`provider-http-${response.status}`);
      }
      if (!response.body) throw Error('invalid-provider-response');
      const reader = response.body.getReader();
      const chunks = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 128000) { await reader.cancel(); throw Error('response-too-large'); }
        chunks.push(Buffer.from(value));
      }
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch (error) {
      // Only locally constructed, bounded codes leave the transport.
      const safe = /^(provider-http-\d{3}|response-too-large|invalid-provider-response)$/.test(error?.message) ? error.message : 'provider-request-failed';
      throw Error(signal?.aborted ? 'cancelled' : safe);
    }
  };
}
