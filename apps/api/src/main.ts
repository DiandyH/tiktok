import { env } from "./config/env.js";
import { buildApp } from "./app.js";

const app = await buildApp();

const stop = async (): Promise<void> => {
  await app.close();
  process.exit(0);
};

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await app.listen({ host: "0.0.0.0", port: env.PORT });
