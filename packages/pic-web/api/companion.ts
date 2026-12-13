import { handleCompanionRequest, type CompanionEnv } from "../src/companion/server/handler.js";

export const maxDuration = 60;

export function POST(request: Request): Promise<Response> {
  return handleCompanionRequest(request, process.env as CompanionEnv);
}
