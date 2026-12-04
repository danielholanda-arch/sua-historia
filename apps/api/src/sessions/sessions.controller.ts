import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { ServerResponse } from 'node:http';
import type { IAuthUser } from '@storyforge/shared';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { CreateSessionSchema, SendActionSchema } from '../common/zod-schemas.js';
import { SessionsService } from './sessions.service.js';

@Controller('sessions')
@UseGuards(AuthGuard)
export class SessionsController {
  constructor(@Inject(SessionsService) private readonly sessionsService: SessionsService) {}

  @Get()
  listSessions(@CurrentUser() user: IAuthUser) {
    return this.sessionsService.listSessions(user.id);
  }

  @Post()
  createSession(@CurrentUser() user: IAuthUser, @Body() body: unknown) {
    const parsed = CreateSessionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.sessionsService.createSession(parsed.data, user);
  }

  @Get(':id')
  getSession(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.sessionsService.getSession(id, user.id);
  }

  @Delete(':id')
  deleteSession(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.sessionsService.deleteSession(id, user.id);
  }

  @Get(':id/events')
  listEvents(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.sessionsService.listSessionEvents(id, user.id);
  }

  @Post(':id/actions')
  sendAction(@CurrentUser() user: IAuthUser, @Param('id') id: string, @Body() body: unknown) {
    const parsed = SendActionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.sessionsService.sendAction(id, parsed.data, undefined, user.id);
  }

  @Post(':id/actions/stream')
  async sendActionStream(
    @CurrentUser() user: IAuthUser,
    @Param('id') id: string,
    @Body() body: unknown,
    @Res() res: ServerResponse,
  ) {
    const parsed = SendActionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (eventName: string, data: unknown) => {
      if (res.writableEnded) return;
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const result = await this.sessionsService.sendAction(
        id,
        parsed.data,
        (progress) => {
          writeEvent('progress', progress);
        },
        user.id,
      );
      writeEvent('done', result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erro inesperado ao processar o turno.';
      writeEvent('error', { message });
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  }

  @Post(':id/undo')
  undoLastTurn(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.sessionsService.undoLastTurn(id, user.id);
  }

  @Post(':id/reset')
  resetSession(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.sessionsService.resetSession(id, user);
  }
}
