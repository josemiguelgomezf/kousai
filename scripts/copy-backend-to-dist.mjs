import { mkdir, copyFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const distDir = join(rootDir, "dist");
const sourceServer = join(rootDir, "server", "server.mjs");
const targetServer = join(distDir, "server.mjs");

await mkdir(distDir, { recursive: true });
await copyFile(sourceServer, targetServer);

console.log("Backend copied to dist/server.mjs");
