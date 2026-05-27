import { Role } from "@prisma/client";
import type { SessionUser } from "./session";

export function hasRole(user: SessionUser, ...roles: Role[]): boolean {
  return roles.some((r) => user.roles.includes(r));
}

export function requireAdmin(user: SessionUser): boolean {
  return hasRole(user, Role.SYSTEM_ADMIN);
}

export function requireManagerOrAdmin(user: SessionUser): boolean {
  return hasRole(user, Role.SYSTEM_ADMIN, Role.ORG_MANAGER);
}
