import { ButtonGlobal } from '@/components/buttonGlobal';
import {
  CardTextarea,
  EmptySectionBox,
  FieldBlock,
  FieldHeading,
  FieldHelp,
  GridTwo,
  ItemCard,
  ItemCardHeader,
  SectionTopBar,
  SmallLabel,
  StandaloneInput,
  StatsNumberGrid,
} from './style';
import type { StoryFormApi } from './types';

export interface IStepMechanicsProps {
  form: StoryFormApi;
  mode: 'stats' | 'keywords' | 'commands';
}

export function StepMechanics({ form, mode }: IStepMechanicsProps) {
  if (mode === 'stats') {
    return (
      <FieldBlock>
        <SectionTopBar>
          <div>
            <FieldHeading>Atributos e indicadores da história (Stat)</FieldHeading>
            <FieldHelp>
              Medidores opcionais (ex.: Reputação, Energia, Afinidade Geral, Estresse) que mudam com
              suas escolhas e aparecem no painel Mundo vivo.
            </FieldHelp>
          </div>
          <ButtonGlobal label="+ Atributo" variant="primary" onClick={form.addStat} />
        </SectionTopBar>

        {(form.blueprint.stats ?? []).length === 0 ? (
          <EmptySectionBox>
            Nenhum atributo personalizado configurado. Clique em + Atributo se quiser que a IA
            rastreie barras ou pontuações na partida.
          </EmptySectionBox>
        ) : (
          (form.blueprint.stats ?? []).map((stat, idx) => (
            <ItemCard key={stat.id}>
              <ItemCardHeader>
                <strong>{stat.name.trim() || `Atributo ${idx + 1}`}</strong>
                <ButtonGlobal label="Remover" onClick={() => form.removeStat(stat.id)} />
              </ItemCardHeader>

              <GridTwo>
                <SmallLabel>
                  Nome do atributo
                  <StandaloneInput
                    aria-label={`Nome do atributo ${idx + 1}`}
                    value={stat.name}
                    onChange={(e) => form.updateStat(stat.id, { name: e.target.value })}
                    placeholder="Ex.: Reputação no Campus"
                  />
                </SmallLabel>

                <StatsNumberGrid>
                  <SmallLabel>
                    Inicial
                    <StandaloneInput
                      type="number"
                      aria-label={`Valor inicial do atributo ${idx + 1}`}
                      value={stat.initialValue}
                      onChange={(e) =>
                        form.updateStat(stat.id, {
                          initialValue: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </SmallLabel>
                  <SmallLabel>
                    Mínimo
                    <StandaloneInput
                      type="number"
                      aria-label={`Mínimo do atributo ${idx + 1}`}
                      value={stat.minValue}
                      onChange={(e) =>
                        form.updateStat(stat.id, {
                          minValue: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </SmallLabel>
                  <SmallLabel>
                    Máximo
                    <StandaloneInput
                      type="number"
                      aria-label={`Máximo do atributo ${idx + 1}`}
                      value={stat.maxValue}
                      onChange={(e) =>
                        form.updateStat(stat.id, {
                          maxValue: Number(e.target.value) || 100,
                        })
                      }
                    />
                  </SmallLabel>
                </StatsNumberGrid>
              </GridTwo>

              <SmallLabel>
                Quando este atributo sobe ou desce?
                <CardTextarea
                  $minHeight={88}
                  aria-label={`Regra do atributo ${idx + 1}`}
                  value={stat.description}
                  onChange={(e) => form.updateStat(stat.id, { description: e.target.value })}
                  placeholder="Ex.: Sobe quando você ajuda colegas em silêncio; cai diante de escândalos públicos."
                />
              </SmallLabel>
            </ItemCard>
          ))
        )}
      </FieldBlock>
    );
  }

  if (mode === 'keywords') {
    return (
      <FieldBlock>
        <SectionTopBar>
          <div>
            <FieldHeading>Livro-Chave (Keyword Book)</FieldHeading>
            <FieldHelp>
              Verbetes de lore ativados por palavras-chave. Sempre que o chat citar um termo
              cadastrado, a IA recebe automaticamente esse contexto extra.
            </FieldHelp>
          </div>
          <ButtonGlobal label="+ Entrada" variant="primary" onClick={form.addKeywordEntry} />
        </SectionTopBar>

        {(form.blueprint.keywordBook ?? []).length === 0 ? (
          <EmptySectionBox>
            Nenhuma entrada no Livro-Chave ainda. Ideal para gírias, grupos secretos, locais
            secundários ou segredos de família.
          </EmptySectionBox>
        ) : (
          (form.blueprint.keywordBook ?? []).map((entry, idx) => (
            <ItemCard key={entry.id}>
              <ItemCardHeader>
                <strong>{entry.title.trim() || `Verbete ${idx + 1}`}</strong>
                <ButtonGlobal label="Remover" onClick={() => form.removeKeywordEntry(entry.id)} />
              </ItemCardHeader>

              <GridTwo>
                <SmallLabel>
                  Título do verbete
                  <StandaloneInput
                    aria-label={`Título do verbete ${idx + 1}`}
                    value={entry.title}
                    onChange={(e) => form.updateKeywordEntry(entry.id, { title: e.target.value })}
                    placeholder="Ex.: Aplicativo CampusTalk"
                  />
                </SmallLabel>

                <SmallLabel>
                  Palavras-chave (separadas por vírgula)
                  <StandaloneInput
                    aria-label={`Palavras-chave do verbete ${idx + 1}`}
                    value={entry.keywords.join(', ')}
                    onChange={(e) =>
                      form.updateKeywordEntry(entry.id, {
                        keywords: e.target.value
                          .split(',')
                          .map((k, kIdx) => (kIdx === 0 ? k : k.replace(/^\s+/, ''))),
                      })
                    }
                    placeholder="Ex.: campustalk, boato, fórum, anônimo"
                  />
                </SmallLabel>
              </GridTwo>

              <SmallLabel>
                Detalhes revelados à IA quando citado
                <CardTextarea
                  $minHeight={116}
                  aria-label={`Conteúdo do verbete ${idx + 1}`}
                  value={entry.content}
                  onChange={(e) => form.updateKeywordEntry(entry.id, { content: e.target.value })}
                  placeholder="Escreva fatos, regras ou informações escondidas que devem guiar o narrador quando o termo surgir..."
                />
              </SmallLabel>
            </ItemCard>
          ))
        )}
      </FieldBlock>
    );
  }

  return (
    <FieldBlock>
      <SectionTopBar>
        <div>
          <FieldHeading>Comandos rápidos (/)</FieldHeading>
          <FieldHelp>
            Atalhos opcionais que o jogador pode digitar ou selecionar no chat para acionar
            consultas ou cenas especiais (ex.: /relacoes, /agenda, /rumores).
          </FieldHelp>
        </div>
        <ButtonGlobal label="+ Comando" variant="primary" onClick={form.addCommand} />
      </SectionTopBar>

      {(form.blueprint.commands ?? []).length === 0 ? (
        <EmptySectionBox>
          Nenhum comando cadastrado. Adicione um comando se quiser oferecer atalhos úteis no chat da
          história.
        </EmptySectionBox>
      ) : (
        (form.blueprint.commands ?? []).map((cmd, idx) => (
          <ItemCard key={cmd.id}>
            <ItemCardHeader>
              <strong>{cmd.command.trim() || `/comando${idx + 1}`}</strong>
              <ButtonGlobal label="Remover" onClick={() => form.removeCommand(cmd.id)} />
            </ItemCardHeader>

            <GridTwo>
              <SmallLabel>
                Comando
                <StandaloneInput
                  aria-label={`Comando ${idx + 1}`}
                  value={cmd.command}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\s+/g, '');
                    form.updateCommand(cmd.id, {
                      command: raw.startsWith('/') || raw === '' ? raw : `/${raw}`,
                    });
                  }}
                  placeholder="Ex.: /relacoes"
                />
              </SmallLabel>

              <SmallLabel>
                Descrição visível no chat
                <StandaloneInput
                  aria-label={`Descrição do comando ${idx + 1}`}
                  value={cmd.description}
                  onChange={(e) => form.updateCommand(cmd.id, { description: e.target.value })}
                  placeholder="Ex.: Mostra como cada colega enxerga você agora"
                />
              </SmallLabel>
            </GridTwo>

            <SmallLabel>
              Instrução para o narrador ao executar este comando
              <CardTextarea
                $minHeight={102}
                aria-label={`Instrução do comando ${idx + 1}`}
                value={cmd.prompt}
                onChange={(e) => form.updateCommand(cmd.id, { prompt: e.target.value })}
                placeholder="Ex.: Faça um panorama do humor, confiança atual e últimas intenções dos personagens próximos sem revelar segredos que o protagonista ainda não descobriu."
              />
            </SmallLabel>
          </ItemCard>
        ))
      )}
    </FieldBlock>
  );
}
