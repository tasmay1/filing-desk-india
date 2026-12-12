// This is a staging preview model. Entitlements must come from trusted server state.
// Test billing records never confer a production entitlement.
export function previewFeatures(
  stage: string | undefined,
  flags: string,
  verifiedPreview: boolean,
) {
  const active = new Set(stage === "staging" ? flags.split(",") : []);
  const pro = verifiedPreview && active.has("pro");
  const adFree = pro && active.has("ad-free");
  return {
    pro,
    adFree,
    adPlacement: active.has("ads") && !adFree,
    advancedAlerts: pro && active.has("advanced-alerts"),
    documentTools: pro && active.has("research"),
    aiRequests: 0,
    liveBilling: false,
  };
}
