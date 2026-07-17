import { registry } from "../openapi.ts";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "../validators/auth.validator.ts";
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from "../validators/announcements.validator.ts";
import { z } from "zod";

// --- AUTH ---

registry.registerPath({
  method: "post",
  path: "/auth/register",
  tags: ["Auth"],
  summary: "Register new user",
  request: {
    body: { content: { "application/json": { schema: registerSchema } } },
  },
  responses: {
    201: { description: "User created successfully" },
    409: { description: "Conflict" },
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/login",
  tags: ["Auth"],
  summary: "User login",
  request: {
    body: { content: { "application/json": { schema: loginSchema } } },
  },
  responses: {
    200: { description: "Success" },
    401: { description: "Invalid credentials" },
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/refresh",
  tags: ["Auth"],
  summary: "Refresh access token",
  request: {
    body: { content: { "application/json": { schema: refreshSchema } } },
  },
  responses: {
    200: { description: "Tokens rotated" },
    401: { description: "Invalid refresh token" },
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/logout",
  tags: ["Auth"],
  summary: "Logout user",
  security: [{ bearerAuth: [] }], // Захищаємо роут
  responses: { 204: { description: "No Content" } },
});

registry.registerPath({
  method: "get",
  path: "/auth/me",
  tags: ["Auth"],
  summary: "Get current user profile",
  security: [{ bearerAuth: [] }],
  responses: { 200: { description: "User profile data" } },
});

// --- ANNOUNCEMENTS ---

registry.registerPath({
  method: "get",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "Get list of announcements",
  request: {
    query: z.object({
      page: z.string().optional(),
      search: z.string().optional(),
      sort: z.enum(["newest", "oldest"]).optional(),
    }),
  },
  responses: { 200: { description: "Paginated list of announcements" } },
});

registry.registerPath({
  method: "get",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Get announcement by ID",
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    200: { description: "Announcement detailed object" },
    404: { description: "Not Found" },
  },
});

registry.registerPath({
  method: "post",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "Create new announcement",
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { "application/json": { schema: createAnnouncementSchema } },
    },
  },
  responses: { 201: { description: "Created successfully" } },
});

registry.registerPath({
  method: "patch",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Update own announcement",
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({ id: z.string() }),
    body: {
      content: { "application/json": { schema: updateAnnouncementSchema } },
    },
  },
  responses: {
    200: { description: "Updated successfully" },
    403: { description: "Access Denied" },
  },
});

registry.registerPath({
  method: "delete",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Delete own announcement",
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({ id: z.string() }),
  },
  responses: {
    204: { description: "Deleted successfully" },
    403: { description: "Access Denied" },
  },
});
