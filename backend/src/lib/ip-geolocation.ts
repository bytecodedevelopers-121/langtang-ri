export interface IpGeolocation {
  country: string;
  countryCode: string;
}

const IPWHOIS_ENDPOINT = 'https://ipwho.is';

/**
 * Best-effort country lookup via ipwho.is. Note this sends the visitor's IP to that service.
 * Returns null on any failure; never throws.
 */
export async function lookupIpGeolocation(ip: string | undefined | null): Promise<IpGeolocation | null> {
  if (!ip) return null;

  try {
    const response = await fetch(`${IPWHOIS_ENDPOINT}/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as { success?: boolean; country?: string; country_code?: string };
    if (!data.success || !data.country || !data.country_code) return null;

    return { country: data.country, countryCode: data.country_code };
  } catch (err) {
    console.error('lookupIpGeolocation: request failed', { ip, err });
    return null;
  }
}
