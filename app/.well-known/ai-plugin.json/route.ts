import {
  buildAiPluginManifest,
  discoveryJson,
  discoveryPreflight,
} from "@/lib/discovery";

export const dynamic = "force-dynamic";

export function GET(request: Request): Response {
  return discoveryJson(request, buildAiPluginManifest(request), true);
}

export function OPTIONS(): Response {
  return discoveryPreflight();
}
