import swaggerUi from "swagger-ui-express";
import type { Express } from "express";

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Backend API",
    version: "1.0.0",
    description: "PERN Bootstrap API Documentation",
  },
  servers: [{ url: "/api" }],
  components: {
    // Auth is cookie-based (better-auth session) — no Bearer token needed
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "better-auth.session_token",
        description:
          "Session cookie set automatically after login via /api/auth/sign-in/email",
      },
    },
    schemas: {
      ApiError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Unauthorized" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", example: "2xqZcaAbvUrWCjiLx1ijFf81cSuAJlf5" },
          name: { type: "string", example: "Charith Wickramasinghe" },
          email: {
            type: "string",
            format: "email",
            example: "user@example.com",
          },
          image: {
            type: "string",
            format: "uri",
            nullable: true,
            example: null,
          },
        },
      },
      UpdateUserBody: {
        type: "object",
        properties: {
          name: {
            type: "string",
            minLength: 1,
            maxLength: 100,
            example: "New Name",
          },
          email: {
            type: "string",
            format: "email",
            example: "new@example.com",
          },
          image: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://example.com/avatar.png",
          },
        },
      },
    },
  },
  paths: {
    "/users/me": {
      get: {
        tags: ["Users"],
        summary: "Get own profile",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "User profile returned",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          "401": {
            description: "Unauthorized — no active session",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiError" },
              },
            },
          },
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Update own profile",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateUserBody" },
            },
          },
        },
        responses: {
          "200": {
            description: "Profile updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          "400": {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiError" },
              },
            },
          },
          "401": {
            description: "Unauthorized — no active session",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiError" },
              },
            },
          },
          "404": {
            description: "User not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiError" },
              },
            },
          },
          "409": {
            description: "Email already in use",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiError" },
              },
            },
          },
        },
      },
    },
  },
};

export function setupSwagger(app: Express) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
}
