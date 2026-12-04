import { Injectable } from '@nestjs/common';
import type { IGameSession, IStory } from '@storyforge/shared';
import type { TurnOutcome } from '../common/zod-schemas.js';

@Injectable()
export class RuleValidatorService {
  validateOutcome(
    outcome: TurnOutcome,
    session: IGameSession,
    story: IStory | null = null,
  ): TurnOutcome {
    const clampedTrustDelta =
      typeof outcome.trustDelta === 'number'
        ? Math.max(-50, Math.min(50, outcome.trustDelta))
        : undefined;

    const allowsResurrection = Boolean(
      story?.blueprint.rules.some((r) =>
        /ressuscit|ressurrei|reviver|imortal/i.test(`${r.label} ${r.description}`),
      ),
    );

    const deadCharacterNames = session.characters
      .filter((c) => c.status === 'dead')
      .map((c) => c.name.toLocaleLowerCase('pt-BR'));

    // Bloqueia mutações ou ressurreições acidentais de NPCs que já estão mortos
    const safeCharacterUpdates = outcome.characterUpdates?.filter((update) => {
      if (allowsResurrection) return true;
      const target = update.characterName.toLocaleLowerCase('pt-BR');
      const isAlreadyDead = deadCharacterNames.some(
        (deadName) => deadName === target || deadName.includes(target) || target.includes(deadName),
      );
      return !isAlreadyDead;
    });

    // Impede que eventos de diálogo/reconciliação sejam aplicados se todos os NPCs locais estiverem mortos
    const hasLivingCharacter = session.characters.some((c) => c.status !== 'dead');
    const safeEvents = hasLivingCharacter
      ? outcome.emittedEvents
      : outcome.emittedEvents.filter((e) => e !== 'RECONCILIATION_ATTEMPTED');

    return {
      ...outcome,
      trustDelta: clampedTrustDelta,
      characterUpdates:
        safeCharacterUpdates && safeCharacterUpdates.length > 0 ? safeCharacterUpdates : undefined,
      emittedEvents: safeEvents,
      dayAdvance: Math.max(0, Math.min(7, outcome.dayAdvance)),
    };
  }
}
