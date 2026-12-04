import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { IAuthUser } from '@storyforge/shared';
import type { IAuthenticatedRequest } from './auth.guard.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): IAuthUser => {
    const req = ctx.switchToHttp().getRequest<IAuthenticatedRequest>();
    return (
      req.user ?? {
        id: 'user-local-1',
        login: 'daniel',
        displayName: 'Daniel Holanda',
      }
    );
  },
);
