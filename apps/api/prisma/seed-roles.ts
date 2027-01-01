/** Roles and permissions the API needs in every environment, production included. */
import type { PrismaClient } from '@prisma/client';

const ROLES: Array<{ key: string; name: string; description: string }> = [
  { key: 'SUPER_ADMIN', name: 'Super administrator', description: 'Everything, including settings' },
  { key: 'ADMIN', name: 'Administrator', description: 'Platform operations' },
  { key: 'BOOKING_MANAGER', name: 'Booking manager', description: 'Bookings and customer care' },
  { key: 'CONTENT_MANAGER', name: 'Content manager', description: 'Destinations, blog, media' },
  { key: 'FINANCE_MANAGER', name: 'Finance manager', description: 'Payments, refunds, payouts' },
  { key: 'VENDOR', name: 'Partner', description: 'A listed travel business' },
  { key: 'CUSTOMER', name: 'Customer', description: 'A traveller' },
  { key: 'TOUR_GUIDE', name: 'Tour guide', description: 'Assigned to departures' },
];

const PERMISSIONS: Array<{ key: string; description: string }> = [
  { key: 'booking:read', description: 'View any booking' },
  { key: 'booking:cancel', description: 'Cancel a booking' },
  { key: 'payment:read', description: 'View payments' },
  { key: 'refund:decide', description: 'Approve or reject refunds' },
  { key: 'payout:approve', description: 'Approve vendor payouts' },
  { key: 'vendor:approve', description: 'Verify partner applications' },
  { key: 'content:publish', description: 'Publish destinations and posts' },
  { key: 'user:manage', description: 'Manage users and roles' },
  { key: 'settings:write', description: 'Change platform settings' },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: PERMISSIONS.map((permission) => permission.key),
  ADMIN: [
    'booking:read',
    'booking:cancel',
    'payment:read',
    'vendor:approve',
    'content:publish',
    'user:manage',
  ],
  BOOKING_MANAGER: ['booking:read', 'booking:cancel', 'payment:read'],
  CONTENT_MANAGER: ['content:publish'],
  FINANCE_MANAGER: ['payment:read', 'refund:decide', 'payout:approve'],
};

export async function seedRoles(prisma: PrismaClient): Promise<Map<string, string>> {
  const ids = new Map<string, string>();

  for (const role of ROLES) {
    const record = await prisma.role.upsert({
      where: { key: role.key },
      create: { ...role, isSystem: true },
      update: { name: role.name, description: role.description },
    });
    ids.set(role.key, record.id);
  }

  for (const permission of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: permission.key },
      create: permission,
      update: { description: permission.description },
    });
  }

  for (const [roleKey, permissionKeys] of Object.entries(ROLE_PERMISSIONS)) {
    const roleId = ids.get(roleKey);
    if (!roleId) continue;
    for (const permissionKey of permissionKeys) {
      const permission = await prisma.permission.findUnique({ where: { key: permissionKey } });
      if (!permission) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId, permissionId: permission.id } },
        create: { roleId, permissionId: permission.id },
        update: {},
      });
    }
  }

  return ids;
}
