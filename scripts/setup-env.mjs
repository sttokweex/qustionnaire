import { randomBytes } from "node:crypto";
import { writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url);
const random = () => randomBytes(32).toString("hex");
const password = random();
const access = random();
const refresh = random();
const rootFile = new URL(".env", root);
try {
  await writeFile(
    rootFile,
    `POSTGRES_USER=questionnaire
POSTGRES_PASSWORD=${password}
POSTGRES_DB=questionnaire
JWT_ACCESS_SECRET=${access}
JWT_REFRESH_SECRET=${refresh}
CLIENT_ORIGIN=http://localhost:8080
`,
    { flag: "wx", mode: 0o600 },
  );
  console.log("Created .env");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Kept existing .env");
}
const existing = Object.fromEntries(
  (await readFile(rootFile, "utf8"))
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const i = line.indexOf("=");
      return [line.slice(0, i), line.slice(i + 1)];
    }),
);
const url = `postgres://${encodeURIComponent(existing.POSTGRES_USER)}:${encodeURIComponent(existing.POSTGRES_PASSWORD)}@localhost:5432/${existing.POSTGRES_DB}`;
try {
  await writeFile(
    new URL("server/.env.local", root),
    `DATABASE_URL=${url}
JWT_ACCESS_SECRET=${existing.JWT_ACCESS_SECRET}
JWT_REFRESH_SECRET=${existing.JWT_REFRESH_SECRET}
CLIENT_ORIGIN=http://localhost:5173
PORT=3000
NODE_ENV=development
`,
    { flag: "wx", mode: 0o600 },
  );
  console.log("Created server/.env.local");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log(
    `Kept existing ${fileURLToPath(new URL("server/.env.local", root))}`,
  );
}
