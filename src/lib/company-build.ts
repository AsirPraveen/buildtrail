import type { Company } from "@/content/types";
import { demoCompany } from "@/content/demo";

// Reads the company profile while the site is built, so the static pages already carry the real
// name and contact details (good for search engines and no flash on load). The profile is public
// in firestore.rules, so the REST API needs no credentials. Pages still refresh it live in the
// browser (CompanyProvider), so edits in the admin show up before the next deploy.

type Value = Record<string, unknown>;

function fromValue(v: Value): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return String(v.integerValue);
  if ("booleanValue" in v) return v.booleanValue;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: Value[] }).values ?? []).map(fromValue);
  if ("mapValue" in v) return fromFields((v.mapValue as { fields?: Record<string, Value> }).fields ?? {});
  return undefined;
}

function fromFields(fields: Record<string, Value>) {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, fromValue(v)]));
}

let cached: Promise<Company> | undefined;

export function companyAtBuild(): Promise<Company> {
  cached ??= (async () => {
    const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!project) return demoCompany;
    const host = process.env.NEXT_PUBLIC_USE_EMULATORS === "true" ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com";
    try {
      const res = await fetch(`${host}/v1/projects/${project}/databases/(default)/documents/settings/company`, { cache: "no-store" });
      if (!res.ok) return demoCompany;
      const json = (await res.json()) as { fields?: Record<string, Value> };
      return { ...demoCompany, ...(fromFields(json.fields ?? {}) as Partial<Company>) };
    } catch {
      return demoCompany;
    }
  })();
  return cached;
}
