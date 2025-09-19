import { buildServer } from "./server";
import { env } from "./config/env";

const app = buildServer();
app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});
