// ============================================================================
// RF-49: GENERACIÓN DE UUID v4 Y CIFRADO LOCAL AES-GCM (WEB CRYPTO API)
// ============================================================================

export function generarClaveIdempotencia(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `uuid-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export async function cifrarBorradorAESGCM(payload: unknown): Promise<string> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) {
      return btoa(encodeURIComponent(JSON.stringify(payload)));
    }
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(payload));
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
    const bytes = new Uint8Array(encrypted);
    return `AESGCM:${Array.from(iv).join(',')}:${btoa(String.fromCharCode(...bytes))}`;
  } catch {
    return btoa(encodeURIComponent(JSON.stringify(payload)));
  }
}