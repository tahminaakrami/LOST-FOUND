import { buildOpenApiSpec, discoveryJson, discoveryPreflight } from "@/lib/discovery";

export const dynamic = "force-dynamic";

export function GET(request: Request): Response {
  return discoveryJson(request, buildOpenApiSpec(request), true);
}

export function OPTIONS(): Response {
  return discoveryPreflight();
}
