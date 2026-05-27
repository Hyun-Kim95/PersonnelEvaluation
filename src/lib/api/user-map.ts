import type { User, UserRole } from "@prisma/client";
import { Role } from "@prisma/client";

export function mapUser(
  user: User & { roles: UserRole[] },
) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    employeeNo: user.employeeNo,
    orgUnitId: user.orgUnitId,
    isActive: user.isActive,
    roles: user.roles.map((r) => r.role),
  };
}
