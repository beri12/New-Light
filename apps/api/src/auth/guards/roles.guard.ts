import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AccessTokenPayload, RoleKey } from '@selam/shared-types';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<RoleKey[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const { user } = context.switchToHttp().getRequest<{ user?: AccessTokenPayload }>();
    if (!user) throw new ForbiddenException('Not authenticated');

    const allowed = user.roles?.some(
      (role) => required.includes(role) || role === 'SUPER_ADMIN',
    );
    if (!allowed) throw new ForbiddenException('Insufficient role');
    return true;
  }
}
