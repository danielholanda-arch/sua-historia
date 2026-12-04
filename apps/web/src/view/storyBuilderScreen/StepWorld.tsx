import { ButtonGlobal } from '@/components/buttonGlobal';
import {
  CardTextarea,
  EmptySectionBox,
  FieldBlock,
  FieldHeading,
  FieldHelp,
  GridThree,
  GridTwo,
  ItemCard,
  ItemCardHeader,
  SectionTopBar,
  SmallLabel,
  StandaloneInput,
  StandaloneSelect,
} from './style';
import type { StoryFormApi } from './types';

export interface IStepWorldProps {
  form: StoryFormApi;
}

export function StepWorld({ form }: IStepWorldProps) {
  return (
    <>
      <FieldBlock>
        <SectionTopBar>
          <div>
            <FieldHeading>
              Personagens da história ({form.blueprint.characters.length})
            </FieldHeading>
            <FieldHelp>
              Defina aparência, curso/papel, traços únicos, manias e segredos de cada personagem.
            </FieldHelp>
          </div>
          <ButtonGlobal label="+ Personagem" variant="primary" onClick={form.addCharacter} />
        </SectionTopBar>

        {form.blueprint.characters.length === 0 ? (
          <EmptySectionBox>
            Nenhum personagem adicionado ainda. Clique em + Personagem para compor o elenco.
          </EmptySectionBox>
        ) : (
          form.blueprint.characters.map((char, idx) => (
            <ItemCard key={char.id}>
              <ItemCardHeader>
                <strong>{char.name.trim() || `Personagem ${idx + 1}`}</strong>
                <ButtonGlobal label="Remover" onClick={() => form.removeCharacter(char.id)} />
              </ItemCardHeader>

              <GridThree>
                <SmallLabel>
                  Nome completo
                  <StandaloneInput
                    aria-label={`Nome do personagem ${idx + 1}`}
                    value={char.name}
                    onChange={(e) => form.updateCharacter(char.id, { name: e.target.value })}
                    placeholder="Ex.: Seo Ji-yeon"
                  />
                </SmallLabel>

                <SmallLabel>
                  Papel, idade e gênero
                  <StandaloneInput
                    aria-label={`Papel do personagem ${idx + 1}`}
                    value={char.role}
                    onChange={(e) => form.updateCharacter(char.id, { role: e.target.value })}
                    placeholder="Ex.: Caloura de Arquitetura (21 · Feminino)"
                  />
                </SmallLabel>

                <SmallLabel>
                  Local inicial
                  <StandaloneSelect
                    aria-label={`Local inicial do personagem ${idx + 1}`}
                    value={char.initialLocationId}
                    onChange={(e) =>
                      form.updateCharacter(char.id, { initialLocationId: e.target.value })
                    }
                  >
                    <option value="">Ponto de partida padrão</option>
                    {form.blueprint.locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name || 'Local sem nome'}
                      </option>
                    ))}
                  </StandaloneSelect>
                </SmallLabel>
              </GridThree>

              <SmallLabel>
                Personalidade, comportamentos únicos e motivação
                <CardTextarea
                  $minHeight={116}
                  aria-label={`Motivação do personagem ${idx + 1}`}
                  value={char.motivation}
                  onChange={(e) => form.updateCharacter(char.id, { motivation: e.target.value })}
                  placeholder="Aparência marcante, jeito de falar, reações físicas quando nervoso(a), objetivos e segredos..."
                />
              </SmallLabel>
            </ItemCard>
          ))
        )}
      </FieldBlock>

      <FieldBlock>
        <SectionTopBar>
          <div>
            <FieldHeading>Locais e cenários ({form.blueprint.locations.length})</FieldHeading>
            <FieldHelp>
              Ambientes que podem servir de palco para cenas, encontros e deslocamentos entre
              regiões/estados.
            </FieldHelp>
          </div>
          <ButtonGlobal label="+ Local" onClick={form.addLocation} />
        </SectionTopBar>

        {form.blueprint.locations.length === 0 ? (
          <EmptySectionBox>
            Nenhum local cadastrado ainda. Adicione o cenário onde a cena começa e outros pontos
            importantes.
          </EmptySectionBox>
        ) : (
          form.blueprint.locations.map((loc, idx) => (
            <ItemCard key={loc.id}>
              <ItemCardHeader>
                <strong>{loc.name.trim() || `Local ${idx + 1}`}</strong>
                <ButtonGlobal label="Remover" onClick={() => form.removeLocation(loc.id)} />
              </ItemCardHeader>

              <GridTwo>
                <SmallLabel>
                  Nome do local
                  <StandaloneInput
                    aria-label={`Nome do local ${idx + 1}`}
                    value={loc.name}
                    onChange={(e) => form.updateLocation(loc.id, { name: e.target.value })}
                    placeholder="Ex.: Refeitório do Centro Estudantil"
                  />
                </SmallLabel>

                <SmallLabel>
                  Região / Estado / Reino
                  <StandaloneInput
                    aria-label={`Região do local ${idx + 1}`}
                    value={loc.region}
                    onChange={(e) => form.updateLocation(loc.id, { region: e.target.value })}
                    placeholder="Ex.: Reino de Valen · Campus Hanbit"
                  />
                </SmallLabel>
              </GridTwo>

              <SmallLabel>
                Atmosfera sensorial e descrição
                <CardTextarea
                  $minHeight={96}
                  aria-label={`Descrição do local ${idx + 1}`}
                  value={loc.description}
                  onChange={(e) => form.updateLocation(loc.id, { description: e.target.value })}
                  placeholder="Cheiros, sons, iluminação e detalhes visuais que a IA deve evocar..."
                />
              </SmallLabel>
            </ItemCard>
          ))
        )}
      </FieldBlock>
    </>
  );
}
