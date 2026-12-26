import { CATEGORIES, ITEM_LIMITS, VENUES } from "./types";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
} as const;

const PRODUCT_DESCRIPTION =
  "Lost & Found platform for universities, schools, hospitals, and offices in Herat.";

function getOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedHost && (forwardedProto === "http" || forwardedProto === "https")) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}

export function discoveryJson(request: Request, data: unknown, cache = false): Response {
  return Response.json(data, {
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": cache ? "public, max-age=300" : "no-store",
    },
  });
}

export function discoveryPreflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function buildAiPluginManifest(request: Request) {
  const origin = getOrigin(request);
  return {
    schema_version: "v1",
    name_for_human: "FINDIT Lost & Found",
    name_for_model: "findit_lost_and_found",
    description_for_human: PRODUCT_DESCRIPTION,
    description_for_model:
      "FINDIT is a free lost and found board for universities, schools, hospitals, offices and conferences, starting in Herat, Afghanistan. Use GET /api/items to browse or search lost and found items by keyword, status, category, venue or date; use POST /api/items to report a lost or found item. No authentication or API key is required.",
    auth: { type: "none" },
    api: { type: "openapi", url: `${origin}/openapi.json` },
    logo_url: `${origin}/icon.svg`,
    contact_email: "support@findit.app",
    legal_info_url: `${origin}/`,
    endpoints: {
      items: `${origin}/api/items`,
      agent_info: `${origin}/api/agent-info`,
      openapi: `${origin}/openapi.json`,
    },
  };
}

export function buildAgentInfo(request: Request) {
  const origin = getOrigin(request);
  return {
    name: "FINDIT",
    description: PRODUCT_DESCRIPTION,
    version: "2.0.0",
    type: "lost-and-found-board",
    auth: { type: "none" },
    base_url: origin,
    endpoints: {
      list_items: {
        method: "GET",
        url: `${origin}/api/items`,
        description:
          "List or search lost and found items. Optionally filter by q, status, category, venue or sort.",
      },
      report_item: {
        method: "POST",
        url: `${origin}/api/items`,
        description:
          "Report a lost or found item. Send a JSON body with status, title, category, venue, location, description and contact, plus an optional image data URL.",
      },
      openapi: {
        method: "GET",
        url: `${origin}/openapi.json`,
        description: "OpenAPI 3.0 specification for the FINDIT items API.",
      },
      ai_plugin: {
        method: "GET",
        url: `${origin}/.well-known/ai-plugin.json`,
        description: "AI plugin manifest for FINDIT.",
      },
    },
    filters: {
      query: "q",
      status: ["lost", "found"],
      categories: CATEGORIES,
      venues: VENUES,
      sort: ["newest", "oldest"],
    },
    items: {
      required_fields: ["status", "title", "category", "venue", "location", "description", "contact"],
      optional_fields: ["image"],
      limits: ITEM_LIMITS,
    },
  };
}

const errorResponse = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
    },
  },
});

export function buildOpenApiSpec(request: Request) {
  const origin = getOrigin(request);
  return {
    openapi: "3.0.3",
    info: {
      title: "FINDIT API",
      version: "2.0.0",
      description: `${PRODUCT_DESCRIPTION} Staff and security desks log found items; owners check their venue's live board and claim what is theirs.`,
      contact: { name: "FINDIT", url: origin },
    },
    servers: [{ url: origin, description: "Current FINDIT deployment" }],
    tags: [{ name: "Items", description: "Browse and report lost and found items" }],
    paths: {
      "/api/items": {
        get: {
          tags: ["Items"],
          operationId: "listItems",
          summary: "List or search lost and found items",
          description:
            "Returns items newest first unless another sort order is requested. All filters are optional and can be combined.",
          parameters: [
            {
              name: "q",
              in: "query",
              required: false,
              description: "Search text matched against titles, descriptions, locations, categories and venues.",
              schema: { type: "string", maxLength: ITEM_LIMITS.searchMax },
            },
            {
              name: "status",
              in: "query",
              required: false,
              description: "Only return lost or found items.",
              schema: { type: "string", enum: ["lost", "found"] },
            },
            {
              name: "category",
              in: "query",
              required: false,
              description: "Only return items in this category.",
              schema: { type: "string", enum: CATEGORIES },
            },
            {
              name: "venue",
              in: "query",
              required: false,
              description: "Only return items for this venue or institution.",
              schema: { type: "string", enum: VENUES },
            },
            {
              name: "sort",
              in: "query",
              required: false,
              description: "Newest first (default) or oldest first.",
              schema: { type: "string", enum: ["newest", "oldest"], default: "newest" },
            },
          ],
          responses: {
            "200": {
              description: "A list of lost and found items.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["items"],
                    properties: {
                      items: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Item" },
                      },
                    },
                  },
                },
              },
            },
            "400": errorResponse("Invalid query parameter."),
            "500": errorResponse("The server could not load the feed."),
            "503": errorResponse("The database is temporarily unavailable."),
          },
        },
        post: {
          tags: ["Items"],
          operationId: "createItem",
          summary: "Report a lost or found item",
          description:
            "Validates and stores a new lost or found item on its venue's live board. No authentication is required.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ItemInput" },
              },
            },
          },
          responses: {
            "201": {
              description: "The item was created.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["item"],
                    properties: {
                      item: { $ref: "#/components/schemas/Item" },
                    },
                  },
                },
              },
            },
            "400": errorResponse("The item failed validation or the body was not valid JSON."),
            "500": errorResponse("The server could not save the item."),
            "503": errorResponse("The database is temporarily unavailable."),
          },
        },
      },
    },
    components: {
      schemas: {
        Item: {
          type: "object",
          required: [
            "id",
            "status",
            "title",
            "category",
            "venue",
            "location",
            "description",
            "contact",
            "image",
            "createdAt",
          ],
          properties: {
            id: { type: "string", description: "Unique item identifier." },
            status: { type: "string", enum: ["lost", "found"] },
            title: { type: "string", minLength: ITEM_LIMITS.titleMin, maxLength: ITEM_LIMITS.titleMax },
            category: { type: "string", enum: CATEGORIES },
            venue: { type: "string", enum: VENUES },
            location: {
              type: "string",
              description: "Specific room, desk, gate or area within the venue.",
              minLength: ITEM_LIMITS.locationMin,
              maxLength: ITEM_LIMITS.locationMax,
            },
            description: {
              type: "string",
              minLength: ITEM_LIMITS.descriptionMin,
              maxLength: ITEM_LIMITS.descriptionMax,
            },
            contact: {
              type: "string",
              description: "Phone number or WhatsApp contact.",
              minLength: ITEM_LIMITS.contactMin,
              maxLength: ITEM_LIMITS.contactMax,
            },
            image: {
              type: "string",
              nullable: true,
              description: "Optional image URL or base64 data URL.",
            },
            createdAt: {
              type: "integer",
              format: "int64",
              description: "Creation time as a Unix timestamp in milliseconds.",
            },
            demo: { type: "boolean", description: "True for the seeded demo listings." },
          },
        },
        ItemInput: {
          type: "object",
          required: ["status", "title", "category", "venue", "location", "description", "contact"],
          properties: {
            status: { type: "string", enum: ["lost", "found"] },
            title: { type: "string", minLength: ITEM_LIMITS.titleMin, maxLength: ITEM_LIMITS.titleMax },
            category: { type: "string", enum: CATEGORIES },
            venue: { type: "string", enum: VENUES },
            location: { type: "string", minLength: ITEM_LIMITS.locationMin, maxLength: ITEM_LIMITS.locationMax },
            description: {
              type: "string",
              minLength: ITEM_LIMITS.descriptionMin,
              maxLength: ITEM_LIMITS.descriptionMax,
            },
            contact: { type: "string", minLength: ITEM_LIMITS.contactMin, maxLength: ITEM_LIMITS.contactMax },
            image: {
              type: "string",
              nullable: true,
              maxLength: ITEM_LIMITS.imageMax,
              description: "Optional JPG, PNG, WebP, GIF or SVG image as a base64 data URL.",
            },
          },
        },
        Error: {
          type: "object",
          required: ["error"],
          properties: {
            error: { type: "string", description: "Human-readable error message." },
            fields: {
              type: "object",
              additionalProperties: { type: "string" },
              description: "Optional per-field validation messages for POST requests.",
            },
          },
        },
      },
    },
  };
}
