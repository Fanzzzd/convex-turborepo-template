import { httpRouter } from "convex/server";
import { authKit } from "./auth";

const http = httpRouter();

// Register WorkOS AuthKit webhook routes
// Endpoint: https://<your-slug>.convex.site/workos/webhook
authKit.registerRoutes(http);

export default http;
