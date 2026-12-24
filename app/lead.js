// Client-side helper: sends a form submission to /api/lead, which forwards it to Salesforce.

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const UTM_STORE = "cg_utm";

// Remember the utm_* tags from the landing URL for the whole browsing session.
export function getUtm() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const fromUrl = {};
  UTM_KEYS.forEach((k) => {
    const v = params.get(k);
    if (v) fromUrl[k] = v;
  });
  try {
    if (Object.keys(fromUrl).length) {
      sessionStorage.setItem(UTM_STORE, JSON.stringify(fromUrl));
      return fromUrl;
    }
    return JSON.parse(sessionStorage.getItem(UTM_STORE) || "{}");
  } catch {
    return fromUrl;
  }
}

// Returns { ok: boolean }
export async function submitLead(fields) {
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, utm: getUtm(), page: window.location.href }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok !== false };
  } catch {
    return { ok: false };
  }
}
