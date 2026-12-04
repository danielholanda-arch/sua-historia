import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type {
  ICharacterState,
  IGameSession,
  IRegionState,
  IStory,
  IWorldRipple,
} from '@storyforge/shared';
import type { TurnOutcome } from '../common/zod-schemas.js';

const RULER_ROLE_REGEX =
  /\b(rei|rainha|monarca|imperador|imperatriz|governador|governadora|lorde|duque|duquesa|pr[ií]ncipe|princesa|presidente|chanceler|regente|diretor|diretora|reitor|reitora|l[ií]der|chefe|comandante|sult[ãa]o|czar|pilar)\b/i;

const ADVISOR_ROLE_REGEX =
  /\b(conselheir[oa]|regente|ministro|ministra|herdeir[oa]|pr[ií]ncipe|princesa|duque|lorde|vice|general|capit[ãa]o)\b/i;

export interface IWorldSimulationOptions {
  previousCharacters?: ICharacterState[];
  outcome?: TurnOutcome;
}

@Injectable()
export class WorldSimulatorService {
  initializeRegions(story: IStory | null, characters: ICharacterState[]): IRegionState[] {
    const regionMap = new Map<string, IRegionState>();

    const registerRegion = (rawName?: string) => {
      const name = rawName?.trim();
      if (!name || regionMap.has(name)) return;
      regionMap.set(name, {
        name,
        rulerStatus: 'stable',
        stability: 75,
        recentNews: [],
      });
    };

    if (story) {
      for (const loc of story.blueprint.locations) {
        registerRegion(loc.region);
      }
      for (const evt of story.blueprint.events) {
        for (const r of evt.regions) {
          registerRegion(r);
        }
      }
    }

    for (const char of characters) {
      registerRegion(char.homeRegion);
    }

    if (regionMap.size === 0) {
      registerRegion('Região Central');
    }

    // Associa governantes iniciais às suas regiões de origem
    for (const char of characters) {
      if (char.status === 'dead') continue;
      if (!this.isRulerCharacter(char)) continue;
      const homeRegion = char.homeRegion ?? this.inferRegionForCharacter(char, story);
      const region = homeRegion ? regionMap.get(homeRegion) : Array.from(regionMap.values())[0];
      if (region && !region.rulerName) {
        region.rulerName = char.name;
        region.rulerRole = char.role;
        region.rulerStatus = 'stable';
      }
    }

    return Array.from(regionMap.values());
  }

  resolveRegionForLocation(locationName: string, story: IStory | null, fallbackRegion: string): string {
    if (!story) return fallbackRegion;
    const normLoc = locationName.trim().toLocaleLowerCase('pt-BR');
    const matched = story.blueprint.locations.find(
      (loc) =>
        loc.name.toLocaleLowerCase('pt-BR') === normLoc ||
        loc.name.toLocaleLowerCase('pt-BR').includes(normLoc) ||
        normLoc.includes(loc.name.toLocaleLowerCase('pt-BR')),
    );
    return matched?.region?.trim() || fallbackRegion;
  }

  private isRulerCharacter(char: Pick<ICharacterState, 'name' | 'role'>): boolean {
    return RULER_ROLE_REGEX.test(`${char.name} ${char.role}`);
  }

  private inferRegionForCharacter(char: ICharacterState, story: IStory | null): string | undefined {
    if (char.homeRegion) return char.homeRegion;
    if (!story) return undefined;
    const bpChar = story.blueprint.characters.find((c) => c.id === char.characterId);
    if (bpChar?.initialLocationId) {
      const loc = story.blueprint.locations.find((l) => l.id === bpChar.initialLocationId);
      if (loc?.region) return loc.region;
    }
    const locByName = story.blueprint.locations.find(
      (l) => l.name.toLocaleLowerCase('pt-BR') === char.locationName.toLocaleLowerCase('pt-BR'),
    );
    return locByName?.region;
  }

  advanceWorld(
    session: IGameSession,
    story: IStory | null,
    dayAdvance: number,
    options: IWorldSimulationOptions = {},
  ): IGameSession {
    const nextWorldDay = session.worldState.worldDay + dayAdvance;
    const currentRegion = this.resolveRegionForLocation(
      session.worldState.currentLocation,
      story,
      session.worldState.region,
    );

    const canonicalFacts = [...session.worldState.canonicalFacts];
    const playerKnownFacts = [...session.worldState.playerKnownFacts];
    const activeCrises = [...session.worldState.activeCrises];
    const characters = session.characters.map((c) => ({
      ...c,
      knownFacts: [...c.knownFacts],
    }));

    const regions: IRegionState[] = (
      session.worldState.regions?.length
        ? session.worldState.regions
        : this.initializeRegions(story, characters)
    ).map((r) => ({
      ...r,
      recentNews: [...r.recentNews],
    }));

    // Garante que a região atual exista na lista de regiões
    if (currentRegion && !regions.some((r) => r.name === currentRegion)) {
      regions.push({
        name: currentRegion,
        rulerStatus: 'stable',
        stability: 75,
        recentNews: [],
      });
    }

    const worldRipples: IWorldRipple[] = (session.worldState.worldRipples ?? []).map((r) => ({
      ...r,
      targetRegions: [...r.targetRegions],
    }));

    const pushUnique = (list: string[], entry: string) => {
      if (entry.trim() && !list.includes(entry)) {
        list.push(entry);
      }
    };

    // 1. Detecta morte ou desaparecimento de governantes (mesmo em outro estado/região)
    const prevById = new Map((options.previousCharacters ?? []).map((c) => [c.characterId, c]));
    for (const char of characters) {
      const prev = prevById.get(char.characterId);
      const justRemoved =
        (char.status === 'dead' || char.status === 'missing') &&
        (!prev || (prev.status !== 'dead' && prev.status !== 'missing'));

      if (!justRemoved) continue;

      const ruledRegion =
        regions.find(
          (r) =>
            r.rulerName &&
            r.rulerName.toLocaleLowerCase('pt-BR') === char.name.toLocaleLowerCase('pt-BR'),
        ) ??
        (this.isRulerCharacter(char)
          ? regions.find((r) => r.name === (char.homeRegion ?? this.inferRegionForCharacter(char, story))) ??
            regions[0]
          : undefined);

      if (!ruledRegion) continue;

      const homeRegionName = ruledRegion.name;
      const inAnotherState =
        homeRegionName.toLocaleLowerCase('pt-BR') !== currentRegion.toLocaleLowerCase('pt-BR');
      const travelDays = inAnotherState ? 2 : 0;
      const eventWord = char.status === 'dead' ? 'Morte' : 'Desaparecimento';
      const rippleTitle = `${eventWord} de ${char.name} (${homeRegionName})`;

      const alreadyQueued = worldRipples.some((r) => r.title === rippleTitle);
      if (!alreadyQueued) {
        const allOtherRegions = regions
          .map((r) => r.name)
          .filter((name) => name !== currentRegion);
        const targetRegions = Array.from(
          new Set([homeRegionName, ...allOtherRegions]),
        );

        worldRipples.push({
          id: `ripple-${randomUUID()}`,
          title: rippleTitle,
          description: inAnotherState
            ? `${char.name} (${char.role} de ${homeRegionName}) foi ${char.status === 'dead' ? 'morto(a)' : 'dado(a) como desaparecido(a)'} fora de seu território, em ${currentRegion}. Mensageiros e rumores levam a notícia até ${homeRegionName}.`
            : `${char.name} (${char.role} de ${homeRegionName}) foi ${char.status === 'dead' ? 'morto(a)' : 'dado(a) como desaparecido(a)'} em ${currentRegion}.`,
          originRegion: currentRegion,
          targetRegions,
          scope: 'global',
          createdOnDay: nextWorldDay,
          arrivalDay: nextWorldDay + travelDays,
          status: 'in_transit',
          relatedCharacterId: char.characterId,
          consequenceSummary: `Crise de sucessão em ${homeRegionName}: o trono/liderança de ${char.name} ficou vago e o estado prepara um novo governante.`,
        });

        pushUnique(
          canonicalFacts,
          `${eventWord} de ${char.name} registrada em ${currentRegion} no Dia ${nextWorldDay} (notícia prevista para chegar em ${homeRegionName} no Dia ${nextWorldDay + travelDays}).`,
        );
      }
    }

    // 2. Registra novos impactos mundiais emitidos pela IA neste turno
    for (const impact of options.outcome?.worldImpacts ?? []) {
      const exists = worldRipples.some(
        (r) => r.title.toLocaleLowerCase('pt-BR') === impact.title.toLocaleLowerCase('pt-BR'),
      );
      if (exists) continue;

      const origin = impact.originRegion ?? currentRegion;
      const targets =
        impact.targetRegions.length > 0
          ? impact.targetRegions
          : impact.scope === 'global'
            ? regions.map((r) => r.name)
            : [origin];

      for (const t of targets) {
        if (!regions.some((r) => r.name === t)) {
          regions.push({ name: t, rulerStatus: 'stable', stability: 70, recentNews: [] });
        }
      }

      worldRipples.push({
        id: `ripple-${randomUUID()}`,
        title: impact.title,
        description: impact.description,
        originRegion: origin,
        targetRegions: targets,
        scope: impact.scope,
        createdOnDay: nextWorldDay,
        arrivalDay: nextWorldDay + impact.travelDays,
        status: 'in_transit',
        consequenceSummary: impact.consequenceSummary,
      });

      // Se a IA já nomeou um novo governante explícito, atualiza a região alvo
      if (impact.newRulerName) {
        const primaryTarget = regions.find((r) => r.name === targets[0]);
        if (primaryTarget) {
          primaryTarget.rulerName = impact.newRulerName;
          primaryTarget.rulerRole = impact.newRulerRole ?? 'Novo Governante';
          primaryTarget.rulerStatus = 'new_ruler';
        }
      }
    }

    // 3. Processa repercussões que chegaram ao destino (arrivalDay <= nextWorldDay)
    const spawnedSuccessionRipples: IWorldRipple[] = [];

    for (const ripple of worldRipples) {
      if (ripple.status !== 'in_transit' || nextWorldDay < ripple.arrivalDay) {
        continue;
      }

      ripple.status = 'arrived';
      const newsLine = ripple.consequenceSummary
        ? `${ripple.title}: ${ripple.consequenceSummary}`
        : `${ripple.title} — ${ripple.description}`;

      pushUnique(canonicalFacts, `[Dia ${nextWorldDay}] Repercussão confirmada: ${newsLine}`);

      // Atualiza regiões afetadas
      for (const targetRegionName of ripple.targetRegions) {
        const region = regions.find(
          (r) => r.name.toLocaleLowerCase('pt-BR') === targetRegionName.toLocaleLowerCase('pt-BR'),
        );
        if (!region) continue;

        pushUnique(region.recentNews, `Dia ${nextWorldDay}: ${ripple.title}`);
        if (region.recentNews.length > 5) {
          region.recentNews = region.recentNews.slice(-5);
        }

        // Verifica se esta repercussão refere-se ao governante desta região
        const deadRuler = ripple.relatedCharacterId
          ? characters.find((c) => c.characterId === ripple.relatedCharacterId)
          : undefined;
        const affectsThisRuler =
          deadRuler &&
          region.rulerName &&
          region.rulerName.toLocaleLowerCase('pt-BR') === deadRuler.name.toLocaleLowerCase('pt-BR');

        if (affectsThisRuler && region.rulerStatus !== 'new_ruler') {
          region.stability = Math.max(15, region.stability - 25);
          region.rulerStatus = 'vacant';
          pushUnique(activeCrises, `Vacância de poder em ${region.name} após queda de ${deadRuler.name}`);

          // Agenda a ascensão/sucessão do novo governante no estado afetado
          const successionTitle = `Novo governante em ${region.name}`;
          if (!worldRipples.some((r) => r.title === successionTitle)) {
            const candidate = characters.find(
              (c) =>
                c.status !== 'dead' &&
                c.characterId !== deadRuler.characterId &&
                c.homeRegion === region.name &&
                ADVISOR_ROLE_REGEX.test(c.role),
            );
            const successorName = candidate ? candidate.name : `Regente de ${region.name}`;
            const successorRole = candidate
              ? `Novo Governante de ${region.name} (ex-${candidate.role})`
              : `Novo Governante / Regente de ${region.name}`;

            spawnedSuccessionRipples.push({
              id: `ripple-${randomUUID()}`,
              title: successionTitle,
              description: `Diante da notícia confirmada sobre ${deadRuler.name}, as lideranças de ${region.name} proclamaram ${successorName} como ${successorRole} para conter o caos e investigar os responsáveis.`,
              originRegion: region.name,
              targetRegions: Array.from(new Set([region.name, ...regions.map((r) => r.name)])),
              scope: 'global',
              createdOnDay: nextWorldDay,
              arrivalDay: nextWorldDay + 2,
              status: 'in_transit',
              consequenceSummary: `${successorName} assumiu o poder em ${region.name} e reorganiza a política do estado.`,
            });
          }
        } else if (ripple.title.startsWith(`Novo governante em ${region.name}`)) {
          // A sucessão se consolida! Promove um NPC existente ou cria um novo governante rastreado
          const candidate = characters.find(
            (c) =>
              c.status !== 'dead' &&
              c.homeRegion === region.name &&
              ADVISOR_ROLE_REGEX.test(c.role),
          );

          if (candidate) {
            candidate.role = `Governante Regente de ${region.name}`;
            region.rulerName = candidate.name;
            region.rulerRole = candidate.role;
          } else {
            const newRulerName = `Regente de ${region.name}`;
            const alreadyExists = characters.some(
              (c) => c.name.toLocaleLowerCase('pt-BR') === newRulerName.toLocaleLowerCase('pt-BR'),
            );
            if (!alreadyExists) {
              const regionLocation =
                story?.blueprint.locations.find((l) => l.region === region.name)?.name ??
                `Sede de ${region.name}`;
              characters.push({
                characterId: `char-ruler-${randomUUID()}`,
                name: newRulerName,
                role: `Novo Governante de ${region.name}`,
                status: 'healthy',
                trustLevel: -15,
                locationName: regionLocation,
                homeRegion: region.name,
                mood: 'Cauteloso e vigilante',
                knownFacts: [
                  `Assumiu o governo de ${region.name} após a queda do antigo governante.`,
                ],
              });
            }
            region.rulerName = newRulerName;
            region.rulerRole = `Novo Governante de ${region.name}`;
          }

          region.rulerStatus = 'new_ruler';
          region.stability = Math.min(80, region.stability + 15);
          ripple.status = 'resolved';
        } else {
          region.stability = Math.max(10, region.stability - 8);
        }
      }

      // Propaga o conhecimento APENAS para NPCs das regiões atingidas (sem onisciência global imediata)
      for (const char of characters) {
        if (char.status === 'dead') continue;
        const charRegion = char.homeRegion ?? this.inferRegionForCharacter(char, story);
        const charAffected =
          ripple.scope === 'global' ||
          (charRegion &&
            ripple.targetRegions.some(
              (t) => t.toLocaleLowerCase('pt-BR') === charRegion.toLocaleLowerCase('pt-BR'),
            ));
        if (charAffected) {
          pushUnique(char.knownFacts, `Soube no Dia ${nextWorldDay}: ${ripple.title}`);
        }
      }

      // O jogador só recebe a notícia automaticamente se estiver em uma das regiões atingidas
      const playerInAffectedRegion = ripple.targetRegions.some(
        (t) => t.toLocaleLowerCase('pt-BR') === currentRegion.toLocaleLowerCase('pt-BR'),
      );
      if (playerInAffectedRegion) {
        pushUnique(playerKnownFacts, `Notícia de mundo (Dia ${nextWorldDay}): ${newsLine}`);
      }
    }

    worldRipples.push(...spawnedSuccessionRipples);

    // 4. Eventos programados no blueprint da história (mantendo isolamento regional)
    if (story) {
      for (const evt of story.blueprint.events) {
        if (nextWorldDay >= evt.triggerMinWorldDay) {
          const crisisMarker = `${evt.title} (Dia ${evt.triggerMinWorldDay})`;
          if (!activeCrises.includes(crisisMarker)) {
            activeCrises.push(crisisMarker);
            pushUnique(canonicalFacts, `Evento global ativo: ${evt.title} — ${evt.summary}`);

            const sameRegion = evt.regions.some(
              (r) => r.toLocaleLowerCase('pt-BR') === currentRegion.toLocaleLowerCase('pt-BR'),
            );
            if (sameRegion || evt.discoveryMode === 'formal') {
              pushUnique(playerKnownFacts, `Notícia recebida: ${evt.title} — ${evt.summary}`);
            }
          }
        }
      }
    }

    // 5. Atualiza tramas (plotThreads) e avanço de ato / encerramento adaptativo
    const plotThreads = session.plotThreads.map((t) => ({ ...t }));
    for (const update of options.outcome?.plotThreadUpdates ?? []) {
      const target = update.title.toLocaleLowerCase('pt-BR');
      const found = plotThreads.find(
        (t) =>
          t.title.toLocaleLowerCase('pt-BR') === target ||
          t.title.toLocaleLowerCase('pt-BR').includes(target) ||
          target.includes(t.title.toLocaleLowerCase('pt-BR')),
      );
      if (found) {
        found.status = update.status;
        if (update.visibility) found.visibility = update.visibility;
      } else {
        plotThreads.push({
          id: `thread-${randomUUID()}`,
          title: update.title,
          status: update.status,
          visibility: update.visibility ?? 'known',
        });
      }
    }

    const maxActs = story?.blueprint.acts.length || 3;
    const nextAct = options.outcome?.actAdvance
      ? Math.max(session.worldState.currentAct, Math.min(maxActs, options.outcome.actAdvance))
      : session.worldState.currentAct;

    if (nextAct > session.worldState.currentAct) {
      const nextActThread = plotThreads[nextAct - 1];
      if (nextActThread && nextActThread.visibility === 'hidden') {
        nextActThread.visibility = 'known';
      }
    }

    const nextStatus = options.outcome?.sessionCompleted ? 'completed' : session.status;

    return {
      ...session,
      status: nextStatus,
      characters,
      plotThreads,
      worldState: {
        ...session.worldState,
        worldDay: nextWorldDay,
        currentAct: nextAct,
        region: currentRegion,
        activeCrises,
        canonicalFacts,
        playerKnownFacts,
        regions,
        worldRipples,
      },
    };
  }
}
