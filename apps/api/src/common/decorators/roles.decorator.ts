import { SetMetadata } from '@nestjs/common';
import type { RoleKey } from '@selam/shared-types';

export const ROLES_KEY = 'roles';

/** Any one of the listed roles may call the route. */
export const Roles = (...roles: RoleKey[]) => SetMetadata(ROLES_KEY, roles);
