// On Windows, `next dev` under Bun returns 404 for every page when the working
// directory has a lowercase drive letter (c:\). Start it from the path's real casing.
import { realpathSync } from "node:fs";

const cwd = realpathSync.native(process.cwd());

const child = Bun.spawn(
  [process.execPath, "run", "--bun", "next", "dev", ...process.argv.slice(2)],
  {
    cwd,
    env: { ...process.env, PWD: cwd },
    stdio: ["inherit", "inherit", "inherit"],
  },
);

// Ctrl+C reaches Next too, so wait for it to shut down instead of exiting first.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => child.kill());

process.exit(await child.exited);
