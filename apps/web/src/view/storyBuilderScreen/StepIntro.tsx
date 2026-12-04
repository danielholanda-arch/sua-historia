import type { IStoryEvent, StoryInevitability } from '@storyforge/shared';
import { ButtonGlobal } from '@/components/buttonGlobal';
import {
  BigTextarea,
  CardTextarea,
  EmptySectionBox,
  FieldBlock,
  FieldHeading,
  FieldHelp,
  FieldTitle,
  GridThree,
  GridTwo,
  ItemCard,
  ItemCardHeader,
  RequiredMark,
  SectionTopBar,
  SmallLabel,
  StandaloneInput,
  StandaloneSelect,
  TextareaFooter,
  TextareaShell,
} from './style';
import type { StoryFormApi } from './types';

const OPENING_MAX = 2000;

export interface IStepIntroProps {
  form: StoryFormApi;
}

export function StepIntro({ form }: IStepIntroProps) {
  return (
    <>
      <FieldBlock>
        <FieldTitle htmlFor="bpOpening">
          Cena / gatilho inicial <RequiredMark>*</RequiredMark>
        </FieldTitle>
        <FieldHelp>
          Primeira situação exata em que o protagonista acorda ou entra no Turno 1, de onde a IA
          constrói a abertura literária completa.
        </FieldHelp>
        <TextareaShell>
          <BigTextarea
            id="bpOpening"
            $minHeight={195}
            maxLength={OPENING_MAX}
            value={form.blueprint.openingHook}
            onChange={(e) => form.updateField('openingHook', e.target.value)}
            placeholder="Descreva o momento exato, o lugar, quem está por perto e o primeiro gancho de tensão..."
          />
          <TextareaFooter>
            <span>Base direta para o primeiro turno gerado pela IA</span>
            <span>
              {form.blueprint.openingHook.length}/{OPENING_MAX}
            </span>
          </TextareaFooter>
        </TextareaShell>
      </FieldBlock>

      <FieldBlock>
        <FieldHeading>Atos da narrativa</FieldHeading>
        <FieldHelp>
          Roteiro em três grandes momentos para orientar a evolução natural da campanha.
        </FieldHelp>

        {form.blueprint.acts.map((act) => (
          <ItemCard key={act.number}>
            <ItemCardHeader>
              <strong>Ato {act.roman}</strong>
            </ItemCardHeader>
            <SmallLabel>
              Título do Ato {act.roman}
              <StandaloneInput
                aria-label={`Título do Ato ${act.roman}`}
                value={act.title}
                onChange={(e) => form.updateAct(act.number, 'title', e.target.value)}
                placeholder="Ex.: Primeiros dias · Virada · Desfecho"
              />
            </SmallLabel>
            <SmallLabel>
              Objetivo e resumo do Ato {act.roman}
              <CardTextarea
                $minHeight={88}
                aria-label={`Resumo do Ato ${act.roman}`}
                value={act.summary}
                onChange={(e) => form.updateAct(act.number, 'summary', e.target.value)}
                placeholder="O que tende a acontecer e amadurecer durante este ato..."
              />
            </SmallLabel>
          </ItemCard>
        ))}
      </FieldBlock>

      <FieldBlock>
        <SectionTopBar>
          <div>
            <FieldHeading>Eventos programados ({form.blueprint.events.length})</FieldHeading>
            <FieldHelp>
              Acontecimentos disparados conforme os dias avançam no mundo vivo.
            </FieldHelp>
          </div>
          <ButtonGlobal label="+ Evento" onClick={form.addEvent} />
        </SectionTopBar>

        {form.blueprint.events.length === 0 ? (
          <EmptySectionBox>
            Nenhum evento programado. Adicione um evento opcional ou siga para a próxima etapa.
          </EmptySectionBox>
        ) : (
          form.blueprint.events.map((evt, idx) => (
            <ItemCard key={evt.id}>
              <ItemCardHeader>
                <strong>Evento {idx + 1}</strong>
                <ButtonGlobal label="Remover" onClick={() => form.removeEvent(evt.id)} />
              </ItemCardHeader>

              <GridThree>
                <SmallLabel>
                  Título do evento
                  <StandaloneInput
                    aria-label={`Título do evento ${idx + 1}`}
                    value={evt.title}
                    onChange={(e) => form.updateEvent(evt.id, { title: e.target.value })}
                    placeholder="Ex.: Postagem no CampusTalk"
                  />
                </SmallLabel>

                <SmallLabel>
                  Tipo de ocorrência
                  <StandaloneSelect
                    aria-label={`Inevitabilidade do evento ${idx + 1}`}
                    value={evt.inevitability}
                    onChange={(e) =>
                      form.updateEvent(evt.id, {
                        inevitability: e.target.value as StoryInevitability,
                      })
                    }
                  >
                    <option value="inevitable">Inevitável</option>
                    <option value="preventable">Evitável</option>
                    <option value="optional">Opcional</option>
                  </StandaloneSelect>
                </SmallLabel>

                <SmallLabel>
                  A partir do Dia
                  <StandaloneInput
                    type="number"
                    min={1}
                    aria-label={`Dia do evento ${idx + 1}`}
                    value={evt.triggerMinWorldDay}
                    onChange={(e) =>
                      form.updateEvent(evt.id, {
                        triggerMinWorldDay: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                  />
                </SmallLabel>
              </GridThree>

              <SmallLabel>
                Tipo & Descoberta
                <GridTwo>
                  <StandaloneSelect
                    aria-label={`Categoria do evento ${idx + 1}`}
                    value={evt.kind}
                    onChange={(e) =>
                      form.updateEvent(evt.id, {
                        kind: e.target.value as IStoryEvent['kind'],
                      })
                    }
                  >
                    <option value="world_event">Evento do mundo</option>
                    <option value="political_plot">Trama / Bastidores</option>
                    <option value="personal_arc">Arco pessoal</option>
                  </StandaloneSelect>

                  <StandaloneSelect
                    aria-label={`Descoberta do evento ${idx + 1}`}
                    value={evt.discoveryMode}
                    onChange={(e) =>
                      form.updateEvent(evt.id, {
                        discoveryMode: e.target.value as IStoryEvent['discoveryMode'],
                      })
                    }
                  >
                    <option value="formal">Notícia formal</option>
                    <option value="contextual">Contextual (por região)</option>
                    <option value="rumor">Boato</option>
                    <option value="hidden">Oculto até descobrir</option>
                  </StandaloneSelect>
                </GridTwo>
              </SmallLabel>

              <SmallLabel>
                Descrição do que acontece no evento
                <CardTextarea
                  $minHeight={88}
                  aria-label={`Resumo do evento ${idx + 1}`}
                  value={evt.summary}
                  onChange={(e) => form.updateEvent(evt.id, { summary: e.target.value })}
                  placeholder="Consequências práticas quando este dia chegar..."
                />
              </SmallLabel>
            </ItemCard>
          ))
        )}
      </FieldBlock>
    </>
  );
}
