import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IAuthUser, ILoginResponse } from '@storyforge/shared';

interface IConfiguredUser extends IAuthUser {
  password: string;
}

interface ITokenPayload {
  sub: string;
  login: string;
  displayName: string;
  exp: number;
}

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const DEFAULT_DEV_SECRET = 'storyforge-local-dev-secret-change-in-env';

@Injectable()
export class AuthService {
  private getSecret(): string {
    return process.env.AUTH_SECRET?.trim() || DEFAULT_DEV_SECRET;
  }

  getConfiguredUsers(): IConfiguredUser[] {
    const user1Login = process.env.AUTH_USER_1_LOGIN?.trim() || 'daniel';
    const user1Password = process.env.AUTH_USER_1_PASSWORD ?? '123456';
    const user1Name = process.env.AUTH_USER_1_NAME?.trim() || 'Daniel Holanda';

    const user2Login = process.env.AUTH_USER_2_LOGIN?.trim() || 'jogador2';
    const user2Password = process.env.AUTH_USER_2_PASSWORD ?? '123456';
    const user2Name = process.env.AUTH_USER_2_NAME?.trim() || 'Jogador 2';

    return [
      {
        id: 'user-local-1',
        login: user1Login,
        password: user1Password,
        displayName: user1Name,
      },
      {
        id: 'user-local-2',
        login: user2Login,
        password: user2Password,
        displayName: user2Name,
      },
    ];
  }

  private safeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  }

  private signToken(user: IAuthUser): string {
    const payload: ITokenPayload = {
      sub: user.id,
      login: user.login,
      displayName: user.displayName,
      exp: Date.now() + TOKEN_TTL_MS,
    };
    const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = createHmac('sha256', this.getSecret())
      .update(encodedPayload)
      .digest('base64url');
    return `${encodedPayload}.${signature}`;
  }

  login(login: string, password: string): ILoginResponse {
    const normalizedLogin = login.trim().toLocaleLowerCase('pt-BR');
    const matched = this.getConfiguredUsers().find(
      (u) => u.login.toLocaleLowerCase('pt-BR') === normalizedLogin,
    );

    if (!matched || !this.safeCompare(matched.password, password)) {
      throw new UnauthorizedException('Usuário ou senha inválidos.');
    }

    const user: IAuthUser = {
      id: matched.id,
      login: matched.login,
      displayName: matched.displayName,
    };

    return {
      token: this.signToken(user),
      user,
    };
  }

  verifyToken(token: string): IAuthUser {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Token de autenticação inválido.');
    }

    const [encodedPayload, providedSig] = parts;
    const expectedSig = createHmac('sha256', this.getSecret())
      .update(encodedPayload)
      .digest('base64url');

    if (!this.safeCompare(providedSig, expectedSig)) {
      throw new UnauthorizedException('Assinatura de token inválida.');
    }

    let payload: ITokenPayload;
    try {
      payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as ITokenPayload;
    } catch {
      throw new UnauthorizedException('Token malformado.');
    }

    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      throw new UnauthorizedException('Sessão expirada. Faça login novamente.');
    }

    const activeUser = this.getConfiguredUsers().find((u) => u.id === payload.sub);
    if (!activeUser) {
      throw new UnauthorizedException('Usuário não encontrado na configuração.');
    }

    return {
      id: activeUser.id,
      login: activeUser.login,
      displayName: activeUser.displayName,
    };
  }
}
