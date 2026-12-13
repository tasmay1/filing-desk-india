const ipoCron = "*/5 * * * *";
export async function trigger(env, send = fetch, ipo = false) {
  if (ipo ? env.IPO_MARKETS_ENABLED !== "true" : env.PAUSED !== "false") return "paused";
  if (!env.SITE_ORIGIN || !env.CRON_SECRET || env.CRON_SECRET.length < 32)
    throw Error("Scheduler configuration missing");
  const u = new URL(env.SITE_ORIGIN);
  if (u.protocol !== "https:" || u.origin !== env.SITE_ORIGIN)
    throw Error("Expected a bare HTTPS origin");
  const res = await send(new URL(ipo ? "/api/jobs/ipo-markets" : "/api/jobs/collect", u), {
    method: "POST",
    headers: { Authorization: "Bearer " + env.CRON_SECRET },
    redirect: "error",
    signal: AbortSignal.timeout(125000),
  });
  if (!res.ok) throw Error("Collection HTTP " + res.status);
  const { state } = await res.json();
  if (!["complete", "paused", ...(ipo ? ["idle"] : [])].includes(state))
    throw Error("Collection incomplete. Review jobs.");
  return state;
}
export default {
  scheduled(event, env, context) {
    context.waitUntil(trigger(env, fetch, event?.cron === ipoCron));
  },
};
