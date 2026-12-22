import { SAMPLE_PROFILES, type SampleProfile } from "./sample-data";

export function findSample(id: unknown): SampleProfile | undefined {
  return typeof id === "string" ? SAMPLE_PROFILES.find((profile) => profile.id === id) : undefined;
}

// Only a sample identifier crosses the trust boundary. Never forward request text.
export function resolveSampleRequest(body: unknown): SampleProfile | undefined {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return undefined;
  const request = body as Record<string, unknown>;
  const keys = Object.keys(request);
  if (keys.length !== 1 || keys[0] !== "sampleId") return undefined;
  return findSample(request.sampleId);
}
