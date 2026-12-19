// Week 9: start the built app for a check, and stop it afterwards. Run after `npm run build`.
import { spawn } from "node:child_process";

export async function startApp(port) {
  const base = `http://localhost:${port}`;
  // Never test an old app that is still running on this port.
  if (await fetch(base).then(() => true, () => false)) throw new Error(`Port ${port} is already in use. Stop that app first.`);
  // Start Next.js directly (not through npx), so stop() really stops the server.
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: ["ignore", "ignore", "pipe"] });
  server.stderr.on("data", (d) => process.stderr.write(d));
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(base);
      return { base, stop: () => server.kill() };
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  server.kill();
  throw new Error("The app did not start within 30 seconds.");
}
