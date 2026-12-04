import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { IStory } from '@storyforge/shared';
import { AppShellGlobal } from '@/components/appShellGlobal';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { ModalGlobal } from '@/components/modalGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import { useStories } from '@/hooks/useStories';
import { useStoryForm, type StoryStepId } from '@/hooks/useStoryForm';
import { buildPath } from '@/utils/buildPath';
import { StepIntro } from './StepIntro';
import { StepMechanics } from './StepMechanics';
import { StepProfile } from './StepProfile';
import { StepSettings } from './StepSettings';
import { StepWorld } from './StepWorld';
import {
  EditorCanvas,
  EmptyStudio,
  Feedback,
  FooterNavButtons,
  FooterStatus,
  LegalHint,
  RequiredMark,
  StepChevron,
  StepPill,
  StepperNav,
  StoriesGrid,
  StudioCardActions,
  StudioCardCover,
  StudioCardTop,
  StudioStoryCard,
} from './style';
import type { IStepOption } from './types';

const STEPS: IStepOption[] = [
  { id: 'profile', label: 'Perfil', required: true },
  { id: 'settings', label: 'Config. Básicas', required: true },
  { id: 'intro', label: 'Abertura', required: true },
  { id: 'world', label: 'Personagens & Locais' },
  { id: 'stats', label: 'Atributos' },
  { id: 'keywords', label: 'Livro-Chave' },
  { id: 'commands', label: 'Comandos /' },
];

export function StoryBuilderScreen() {
  const { storyId } = useParams();
  const navigate = useNavigate();
  const {
    stories,
    loading,
    generating,
    getStoryById,
    generateBlueprint,
    saveDraft,
    publishStory,
    deleteStory,
  } = useStories({ mineOnly: true });

  const form = useStoryForm({ saveDraft, publishStory });
  const { loadStory, resetEmpty } = form;

  const [modalOpen, setModalOpen] = useState(Boolean(storyId));
  const [storyToDelete, setStoryToDelete] = useState<IStory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const openEditorWithStory = useCallback(
    (story: IStory) => {
      loadStory(story);
      setModalOpen(true);
    },
    [loadStory],
  );

  const openModalForNewStory = useCallback(() => {
    resetEmpty();
    setModalOpen(true);
  }, [resetEmpty]);

  useEffect(() => {
    if (storyId) {
      void getStoryById(storyId).then((story) => {
        if (story) openEditorWithStory(story);
      });
    }
  }, [storyId, getStoryById, openEditorWithStory]);

  const forceCloseModal = () => {
    setConfirmDiscard(false);
    setModalOpen(false);
    if (storyId) {
      navigate(buildPath('studio'));
    }
  };

  const handleCloseModal = () => {
    if (form.isDirty) {
      setConfirmDiscard(true);
      return;
    }
    forceCloseModal();
  };

  const handleConfirmDelete = async () => {
    if (!storyToDelete || deleting) return;
    setDeleting(true);
    try {
      await deleteStory(storyToDelete.id);
      if (form.savedId === storyToDelete.id) {
        setModalOpen(false);
        form.setSavedId(undefined);
      }
      setStoryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleGenerateWithAi = async () => {
    if (form.premisePrompt.trim().length < 10) {
      form.setErrorMessage('Escreva uma premissa com pelo menos 10 caracteres para gerar com IA.');
      return;
    }
    try {
      const generated = await generateBlueprint(form.premisePrompt.trim());
      form.applyGeneratedBlueprint(generated);
    } catch (err) {
      form.setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao gerar estrutura com IA.',
      );
    }
  };

  const currentStepIdx = STEPS.findIndex((s) => s.id === form.activeStep);
  const goToStep = (step: StoryStepId) => form.setActiveStep(step);
  const prevStep = currentStepIdx > 0 ? STEPS[currentStepIdx - 1] : undefined;
  const nextStep = currentStepIdx < STEPS.length - 1 ? STEPS[currentStepIdx + 1] : undefined;

  return (
    <AppShellGlobal
      title="Estúdio"
      eyebrow="Suas histórias criadas"
      actions={
        <ButtonGlobal label="+ Nova história" variant="primary" onClick={openModalForNewStory} />
      }
    >
      {loading ? (
        <EmptyStudio>Carregando histórias...</EmptyStudio>
      ) : stories.length === 0 ? (
        <EmptyStudio>
          <span>Nenhuma história criada no Estúdio ainda.</span>
          <ButtonGlobal
            label="+ Criar primeira história"
            variant="primary"
            onClick={openModalForNewStory}
          />
        </EmptyStudio>
      ) : (
        <StoriesGrid>
          {stories.map((story) => (
            <StudioStoryCard key={story.id}>
              {story.coverImage ? (
                <StudioCardCover src={story.coverImage} alt={`Capa de ${story.title}`} />
              ) : null}

              <StudioCardTop>
                <TagGlobal tone={story.status === 'published' ? 'gold' : 'purple'}>
                  {story.status === 'published' ? `Publicada v${story.version}` : 'Rascunho'}
                </TagGlobal>
                {story.blueprint.genre ? (
                  <TagGlobal tone="neutral">{story.blueprint.genre}</TagGlobal>
                ) : null}
              </StudioCardTop>

              <h2>{story.title}</h2>
              <p>{story.subtitle || story.premisePrompt || 'Sem descrição curta.'}</p>

              <StudioCardActions>
                <ButtonGlobal
                  label="Editar"
                  variant="primary"
                  onClick={() => openEditorWithStory(story)}
                />
                <ButtonGlobal label="Excluir" onClick={() => setStoryToDelete(story)} />
              </StudioCardActions>
            </StudioStoryCard>
          ))}
        </StoriesGrid>
      )}

      <ModalGlobal
        open={modalOpen}
        size="wide"
        title={form.savedId ? `Editar · ${form.title || 'História'}` : 'Criar história'}
        subtitle="Configure perfil, diretrizes, abertura, elenco e mecânicas do mundo vivo."
        onClose={handleCloseModal}
        headerActions={
          <>
            <ButtonGlobal label="Salvar rascunho" onClick={() => void form.handleSaveDraft()} />
            <ButtonGlobal
              label="Publicar"
              variant="primary"
              onClick={() => void form.handlePublish()}
            />
          </>
        }
        footer={
          <>
            <FooterStatus>
              {form.errorMessage ? (
                <Feedback $error role="alert">
                  {form.errorMessage}
                </Feedback>
              ) : form.statusMessage ? (
                <Feedback role="status">{form.statusMessage}</Feedback>
              ) : (
                <LegalHint>
                  Campos com <RequiredMark>*</RequiredMark> estruturam a apresentação e o início do
                  chat.
                </LegalHint>
              )}
            </FooterStatus>

            <FooterNavButtons>
              <ButtonGlobal
                label="← Anterior"
                disabled={!prevStep}
                onClick={() => prevStep && goToStep(prevStep.id)}
              />
              <ButtonGlobal
                label={nextStep ? 'Próximo →' : 'Concluído'}
                variant={nextStep ? 'primary' : 'secondary'}
                disabled={!nextStep}
                onClick={() => nextStep && goToStep(nextStep.id)}
              />
            </FooterNavButtons>
          </>
        }
      >
        <StepperNav role="tablist" aria-label="Etapas da criação da história">
          {STEPS.map((step, idx) => {
            const label =
              step.id === 'world'
                ? `${step.label} (${form.blueprint.characters.length})`
                : step.id === 'stats' && (form.blueprint.stats?.length ?? 0) > 0
                  ? `${step.label} (${form.blueprint.stats?.length ?? 0})`
                  : step.id === 'keywords' && (form.blueprint.keywordBook?.length ?? 0) > 0
                    ? `${step.label} (${form.blueprint.keywordBook?.length ?? 0})`
                    : step.id === 'commands' && (form.blueprint.commands?.length ?? 0) > 0
                      ? `${step.label} (${form.blueprint.commands?.length ?? 0})`
                      : step.label;

            return (
              <StepPill
                key={step.id}
                type="button"
                role="tab"
                aria-selected={form.activeStep === step.id}
                $active={form.activeStep === step.id}
                onClick={() => goToStep(step.id)}
              >
                <span>{label}</span>
                {step.required ? <RequiredMark aria-hidden="true">*</RequiredMark> : null}
                {idx < STEPS.length - 1 ? <StepChevron aria-hidden="true">›</StepChevron> : null}
              </StepPill>
            );
          })}
        </StepperNav>

        <EditorCanvas>
          {form.activeStep === 'profile' ? <StepProfile form={form} /> : null}
          {form.activeStep === 'settings' ? (
            <StepSettings
              form={form}
              generating={generating}
              onGenerateWithAi={() => void handleGenerateWithAi()}
            />
          ) : null}
          {form.activeStep === 'intro' ? <StepIntro form={form} /> : null}
          {form.activeStep === 'world' ? <StepWorld form={form} /> : null}
          {form.activeStep === 'stats' ||
          form.activeStep === 'keywords' ||
          form.activeStep === 'commands' ? (
            <StepMechanics form={form} mode={form.activeStep} />
          ) : null}
        </EditorCanvas>
      </ModalGlobal>

      <ModalGlobal
        open={Boolean(storyToDelete)}
        size="compact"
        title="Excluir história?"
        subtitle={storyToDelete ? `Remover "${storyToDelete.title}"` : undefined}
        onClose={() => {
          if (!deleting) setStoryToDelete(null);
        }}
        footer={
          <FooterNavButtons>
            <ButtonGlobal
              label="Cancelar"
              disabled={deleting}
              onClick={() => setStoryToDelete(null)}
            />
            <ButtonGlobal
              label={deleting ? 'Excluindo...' : 'Confirmar exclusão'}
              variant="primary"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
            />
          </FooterNavButtons>
        }
      >
        <p>
          Tem certeza que deseja excluir esta história? Todas as sessões e históricos vinculados a
          ela serão removidos permanentemente.
        </p>
      </ModalGlobal>

      <ModalGlobal
        open={confirmDiscard}
        size="compact"
        title="Descartar alterações?"
        subtitle="Você possui edições ainda não salvas"
        onClose={() => setConfirmDiscard(false)}
        footer={
          <FooterNavButtons>
            <ButtonGlobal label="Continuar editando" onClick={() => setConfirmDiscard(false)} />
            <ButtonGlobal label="Descartar e sair" variant="primary" onClick={forceCloseModal} />
          </FooterNavButtons>
        }
      >
        <p>Se fechar agora sem salvar, as alterações feitas nesta história serão perdidas.</p>
      </ModalGlobal>
    </AppShellGlobal>
  );
}
