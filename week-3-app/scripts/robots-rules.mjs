// Week 9: a small robots.txt reader, used by check-seo.mjs and tested in tests/seo.test.mjs.

/** Which robots.txt group applies to a bot, and is "/" allowed for it? */
export function rootAllowed(robots, bot) {
  const groups = [];
  let current = null;
  for (const raw of robots.split("\n")) {
    const line = raw.split("#")[0].trim();
    const [key, ...rest] = line.split(":");
    const value = rest.join(":").trim();
    if (/^user-agent$/i.test(key)) {
      if (!current || current.rules.length) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
    } else if (/^(allow|disallow)$/i.test(key) && current) {
      current.rules.push({ allow: /^allow$/i.test(key), path: value });
    }
  }
  const group = groups.find((g) => g.agents.includes(bot.toLowerCase())) ?? groups.find((g) => g.agents.includes("*"));
  if (!group) return true;
  const match = group.rules.filter((r) => r.path && "/".startsWith(r.path)).sort((a, b) => b.path.length - a.path.length)[0];
  return !match || match.allow;
}
