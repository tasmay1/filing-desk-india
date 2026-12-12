import { execFileSync as run } from "node:child_process";
const git = (...args) => run("git", args, { maxBuffer: 32e6 }).toString();
const seen = new Set(),
  failures = new Set();
const keys =
  /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|(?:github_pat_|gh[pousr]_|sb_secret_|AIza|sk_live_|whsec_|re_)[\w-]{25,}|AKIA[A-Z0-9]{16}|postgres(?:ql)?:\/\/[^:\s]+:[^\s@]{10,}@[^/\s]+/g;
for (const rev of git("rev-list", "HEAD").trim().split("\n").concat("")) {
  const files = rev
    ? git("ls-tree", "-rz", rev)
    : git("ls-files", "--stage", "-z");
  for (const entry of files.split("\0").filter(Boolean)) {
    const [head, file] = entry.split("\t"),
      sha = head.split(" ")[rev ? 2 : 1];
    if (
      /(^|\/)(\.env(?!\.example$)|\.dev\.vars|credentials.*\.json|service-account.*\.json)|\.(key|p12|pem|dump|bundle|zip|har)$/.test(
        file,
      )
    )
      failures.add(file);
    if (seen.has(sha)) continue;
    seen.add(sha);
    const body = git("cat-file", "blob", sha);
    if (body.includes("\0")) continue;
    if (
      body.match(keys) ||
      /^\s*(?:export )?[A-Z0-9_]*(?:SECRET|PRIVATE_KEY|API_KEY|SERVICE_ROLE_KEY|TOKEN|PASSWORD)[ \t]*=[ \t]*["']?[\w+/.=-]{12,}/m.test(
        body,
      )
    )
      failures.add(file);
    for (const match of body.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]{10,}/g)) {
      if (
        Buffer.from(match[1], "base64url").toString().includes("service_role")
      )
        failures.add(file);
    }
  }
}
if (failures.size) {
  console.error("Review possible credentials in", ...failures);
  process.exit(1);
}
console.log(
  "Credential and filename checks passed for",
  seen.size,
  "Git objects",
);
