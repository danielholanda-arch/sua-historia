import { useState } from 'react';
import { ButtonGlobal } from '@/components/buttonGlobal';
import {
  AddInlineRow,
  BigInput,
  BigTextarea,
  FieldBlock,
  FieldHeading,
  FieldHelp,
  FieldTitle,
  InputShell,
  RequiredMark,
  RuleList,
  RuleRowCard,
  SectionTopBar,
  StandaloneInput,
  TextareaFooter,
  TextareaShell,
} from './style';
import type { StoryFormApi } from './types';

const PREMISE_MAX = 3000;
const CRISIS_MAX = 500;

export interface IStepSettingsProps {
  form: StoryFormApi;
  generating: boolean;
  onGenerateWithAi: () => void;
}

export function StepSettings({ form, generating, onGenerateWithAi }: IStepSettingsProps) {
  const [newRuleLabel, setNewRuleLabel] = useState('');
  const [newRuleDesc, setNewRuleDesc] = useState('');

  const handleAddRuleClick = () => {
    if (!newRuleLabel.trim()) return;
    form.addRule(newRuleLabel, newRuleDesc);
    setNewRuleLabel('');
    setNewRuleDesc('');
  };

  return (
    <>
      <FieldBlock>
        <FieldTitle htmlFor="bpTone">Tom e estilo de narração</FieldTitle>
        <FieldHelp>
          Define a cadência da escrita da IA, o foco em detalhes sensoriais e nível de tensão.
        </FieldHelp>
        <InputShell>
          <BigInput
            id="bpTone"
            value={form.blueprint.tone}
            onChange={(e) => form.updateField('tone', e.target.value)}
            placeholder="Ex.: Intimista, cinematográfico, realista e atento às entrelinhas"
          />
        </InputShell>
      </FieldBlock>

      <FieldBlock>
        <SectionTopBar>
          <div>
            <FieldTitle htmlFor="storyPremise">
              Premissa e diretrizes do universo <RequiredMark>*</RequiredMark>
            </FieldTitle>
            <FieldHelp>
              Descreva o cenário geral, época, dinâmica social, papel do jogador e o que está em
              jogo desde o início.
            </FieldHelp>
          </div>
          <ButtonGlobal
            label={generating ? 'Gerando estrutura...' : 'Gerar estrutura com IA'}
            variant="primary"
            disabled={generating || form.premisePrompt.trim().length < 10}
            onClick={onGenerateWithAi}
          />
        </SectionTopBar>

        <TextareaShell>
          <BigTextarea
            id="storyPremise"
            $minHeight={190}
            maxLength={PREMISE_MAX}
            value={form.premisePrompt}
            onChange={(e) => form.setPremisePrompt(e.target.value)}
            placeholder="Conte como este mundo funciona, onde se passa e qual é a relação inicial com o elenco..."
          />
          <TextareaFooter>
            <span>Usado no sumário do chat e em cada turno do narrador</span>
            <span>
              {form.premisePrompt.length}/{PREMISE_MAX}
            </span>
          </TextareaFooter>
        </TextareaShell>
      </FieldBlock>

      <FieldBlock>
        <FieldTitle htmlFor="bpCrisis">Conflito ou evento global</FieldTitle>
        <FieldHelp>
          Situação maior em andamento no mundo ou instituição (pode evoluir mesmo longe do
          protagonista).
        </FieldHelp>
        <TextareaShell>
          <BigTextarea
            id="bpCrisis"
            $minHeight={105}
            maxLength={CRISIS_MAX}
            value={form.blueprint.globalCrisis}
            onChange={(e) => form.updateField('globalCrisis', e.target.value)}
            placeholder="Opcional · Ex.: Corte repentino de bolsas e boatos anônimos no campus..."
          />
          <TextareaFooter>
            <span>
              {form.blueprint.globalCrisis.length}/{CRISIS_MAX}
            </span>
          </TextareaFooter>
        </TextareaShell>
      </FieldBlock>

      <FieldBlock>
        <FieldTitle htmlFor="bpPolitics">Trama e tensão central</FieldTitle>
        <FieldHelp>
          Conflitos de interesse, segredos de família ou rivalidades silenciosas que movem o enredo.
        </FieldHelp>
        <TextareaShell>
          <BigTextarea
            id="bpPolitics"
            $minHeight={105}
            maxLength={CRISIS_MAX}
            value={form.blueprint.politicalPlot}
            onChange={(e) => form.updateField('politicalPlot', e.target.value)}
            placeholder="Opcional · Ex.: Equilibrar lealdades verdadeiras contra pressões do conselho..."
          />
          <TextareaFooter>
            <span>
              {form.blueprint.politicalPlot.length}/{CRISIS_MAX}
            </span>
          </TextareaFooter>
        </TextareaShell>
      </FieldBlock>

      <FieldBlock>
        <FieldHeading>Regras de consistência do narrador</FieldHeading>
        <FieldHelp>
          Limites que a IA nunca deve quebrar (ex.: realismo emocional, conhecimento limitado,
          mortes permanentes).
        </FieldHelp>

        {form.blueprint.rules.length > 0 ? (
          <RuleList>
            {form.blueprint.rules.map((rule, idx) => (
              <RuleRowCard key={rule.id}>
                <StandaloneInput
                  aria-label={`Nome da regra ${idx + 1}`}
                  value={rule.label}
                  onChange={(e) => form.updateRule(rule.id, { label: e.target.value })}
                  placeholder="Título da regra"
                />
                <StandaloneInput
                  aria-label={`Descrição da regra ${idx + 1}`}
                  value={rule.description}
                  onChange={(e) => form.updateRule(rule.id, { description: e.target.value })}
                  placeholder="Como a IA deve respeitar esta regra..."
                />
                <ButtonGlobal label="Remover" onClick={() => form.removeRule(rule.id)} />
              </RuleRowCard>
            ))}
          </RuleList>
        ) : null}

        <AddInlineRow>
          <StandaloneInput
            aria-label="Nova regra do universo"
            placeholder="Nome da regra (ex.: Conhecimento limitado)"
            value={newRuleLabel}
            onChange={(e) => setNewRuleLabel(e.target.value)}
          />
          <StandaloneInput
            aria-label="Descrição da nova regra"
            placeholder="Explicação curta para o narrador..."
            value={newRuleDesc}
            onChange={(e) => setNewRuleDesc(e.target.value)}
          />
          <ButtonGlobal label="+ Regra" onClick={handleAddRuleClick} />
        </AddInlineRow>
      </FieldBlock>
    </>
  );
}
