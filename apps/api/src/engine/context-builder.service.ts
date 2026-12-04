import { Injectable } from '@nestjs/common';
import type { IGameSession, IStory, IUserPreferences, ResponseTokenTier } from '@storyforge/shared';
import { RESPONSE_TOKEN_CONFIG } from '../common/response-tokens.js';

@Injectable()
export class ContextBuilderService {
  buildTurnContext(
    session: IGameSession,
    story: IStory | null,
    narrativeDensity: IUserPreferences['narrativeDensity'] = 'balanced',
    playerName = 'Protagonista',
    actionText = '',
    responseTokens: ResponseTokenTier = 800,
  ): string {
    const recentTurns = session.turns.slice(-6).map((t) => `[${t.speaker}] ${t.text}`);
    const rules = story?.blueprint.rules.map((r) => `- ${r.label}: ${r.description}`) ?? [];
    const currentLocObj = story?.blueprint.locations.find(
      (loc) => loc.name === session.worldState.currentLocation,
    );

    const characters = session.characters.map((c) => {
      const blueprintChar = story?.blueprint.characters.find((bc) => bc.id === c.characterId);
      const motivation = blueprintChar?.motivation ? ` | motivação: ${blueprintChar.motivation}` : '';
      const mood = c.mood ? ` | humor: ${c.mood}` : '';
      const home = c.homeRegion ? ` | origem/estado: ${c.homeRegion}` : '';
      const thought = c.internalThought ? ` | pensamento interno privado: "${c.internalThought}"` : '';
      const facts = c.knownFacts.length ? ` | sabe: ${c.knownFacts.join('; ')}` : '';
      return `- ${c.name} (${c.role}, status=${c.status}, confiança=${c.trustLevel}, local=${c.locationName}${home}${mood}${motivation}${thought}${facts})`;
    });

    const regionsBlock = (session.worldState.regions ?? []).map((r) => {
      const rulerInfo = r.rulerName
        ? `governante=${r.rulerName} (${r.rulerRole ?? 'líder'}, situação=${r.rulerStatus})`
        : `liderança=${r.rulerStatus}`;
      const news = r.recentNews.length ? ` | últimas notícias: ${r.recentNews.slice(-2).join('; ')}` : '';
      return `- ${r.name}: ${rulerInfo}, estabilidade=${r.stability}/100${news}`;
    });

    const ripplesBlock = (session.worldState.worldRipples ?? [])
      .slice(-6)
      .map((rp) => {
        const statusLabel =
          rp.status === 'in_transit'
            ? `EM TRÂNSITO (chega no Dia ${rp.arrivalDay} em ${rp.targetRegions.join(', ')} — NÃO vaze para quem está longe antes da chegada)`
            : `CONFIRMADA NO MUNDO (${rp.targetRegions.join(', ')})`;
        return `- ${rp.title} [${statusLabel}]: ${rp.consequenceSummary ?? rp.description}`;
      });

    const activeThreads = session.plotThreads
      .filter((t) => t.status === 'active' || t.status === 'escalated')
      .map((t) => `- ${t.title} (${t.status}, ${t.visibility})`);

    const agenda = session.worldState.upcomingAgenda ?? [];

    const statsBlock =
      session.stats && session.stats.length > 0
        ? session.stats.map(
            (s) =>
              `- ${s.name}: ${s.value} (escala ${s.minValue}..${s.maxValue})${s.description ? ` — ${s.description}` : ''}`,
          )
        : [];

    const searchableText = [actionText, ...recentTurns.slice(-3)].join(' ').toLocaleLowerCase('pt-BR');
    const matchedLore = (story?.blueprint.keywordBook ?? [])
      .filter((entry) =>
        entry.keywords.some((kw) => {
          const clean = kw.trim().toLocaleLowerCase('pt-BR');
          return clean.length > 0 && searchableText.includes(clean);
        }),
      )
      .map((entry) => `- ${entry.title || entry.keywords[0]}: ${entry.content}`);

    const protagonistLabel = [
      playerName,
      session.protagonistRole ? `(${session.protagonistRole})` : '',
      session.protagonistBio ? `— ${session.protagonistBio}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const tokenSpec = RESPONSE_TOKEN_CONFIG[responseTokens];

    return [
      `História: ${session.storyTitle} (v${session.storyVersion})`,
      story?.blueprint.genre ? `Gênero: ${story.blueprint.genre} | Tom: ${story.blueprint.tone}` : '',
      story?.premisePrompt ? `Premissa do universo: ${story.premisePrompt}` : '',
      `Protagonista: ${protagonistLabel}`,
      `Orçamento de resposta escolhido pelo jogador: ${tokenSpec.multiplier} (${tokenSpec.tokens} tokens · média ~${tokenSpec.avgChars} caracteres, alvo entre ${tokenSpec.minChars} e ${tokenSpec.maxChars} caracteres · densidade ${narrativeDensity})`,
      `Dia do mundo: ${session.worldState.worldDay} | Local: ${session.worldState.currentLocation} (${session.worldState.region})${currentLocObj ? ` — ${currentLocObj.description}` : ''} | Ato: ${session.worldState.currentAct}`,
      rules.length ? `Regras do universo:\n${rules.join('\n')}` : '',
      regionsBlock.length
        ? `Estado político das regiões/estados (mantenha consistência de sucessão e notícias):\n${regionsBlock.join('\n')}`
        : '',
      ripplesBlock.length
        ? `Repercussões e notícias circulando no mundo:\n${ripplesBlock.join('\n')}`
        : '',
      statsBlock.length ? `Atributos atuais da história:\n${statsBlock.join('\n')}` : '',
      matchedLore.length ? `Livro-Chave ativado nesta cena:\n${matchedLore.join('\n')}` : '',
      activeThreads.length ? `Tramas ativas:\n${activeThreads.join('\n')}` : '',
      agenda.length ? `Agenda / Compromissos próximos:\n${agenda.map((a) => `- ${a}`).join('\n')}` : '',
      `Fatos conhecidos pelo jogador:\n${session.worldState.playerKnownFacts.map((f) => `- ${f}`).join('\n')}`,
      `Personagens (cada um só conhece os próprios fatos e pensamentos):\n${characters.join('\n')}`,
      `Últimos turnos da cena:\n${recentTurns.join('\n')}`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }
}
