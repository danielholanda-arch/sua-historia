import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { IStory } from '@storyforge/shared';
import { AppShellGlobal } from '@/components/appShellGlobal';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import { useGameSession } from '@/hooks/useGameSession';
import { useProfile } from '@/hooks/useProfile';
import { useStories } from '@/hooks/useStories';
import { buildPath } from '@/utils/buildPath';
import {
  ActivePersonaBar,
  CardFooter,
  CardHeader,
  EmptyState,
  FilterBar,
  FooterMiniBtn,
  Grid,
  SearchInput,
  StoryCard,
  StoryCover,
  StorySubtitle,
  StoryTitle,
} from './style';

export function HomeScreen() {
  const navigate = useNavigate();
  const { stories, loading } = useStories();
  const { sessions, createSession } = useGameSession();
  const { profile } = useProfile();

  const [search, setSearch] = useState('');
  const [openingStoryId, setOpeningStoryId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  const activeCharacter = useMemo(
    () => profile?.characters.find((c) => c.id === profile.activeCharacterId),
    [profile],
  );

  const publishedStories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-BR');
    return stories
      .filter((story) => story.status === 'published')
      .filter((story) => {
        if (!query) return true;
        return (
          story.title.toLocaleLowerCase('pt-BR').includes(query) ||
          story.subtitle.toLocaleLowerCase('pt-BR').includes(query) ||
          story.blueprint.genre.toLocaleLowerCase('pt-BR').includes(query)
        );
      });
  }, [stories, search]);

  const startFreshSession = async (story: IStory) => {
    if (openingStoryId) return;
    setOpenError(null);
    setOpeningStoryId(story.id);
    try {
      const created = await createSession(
        story,
        activeCharacter
          ? {
              name: activeCharacter.name,
              role: activeCharacter.role,
              bio: [activeCharacter.details, activeCharacter.bio].filter(Boolean).join(' · '),
              responseTokens: profile?.preferences.responseTokens,
            }
          : { responseTokens: profile?.preferences.responseTokens },
      );
      navigate(buildPath('play', { sessionId: created.id }));
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : 'Erro ao abrir história.');
    } finally {
      setOpeningStoryId(null);
    }
  };

  const handleOpenStoryChat = async (story: IStory) => {
    if (openingStoryId) return;
    const existingSession = sessions.find((s) => s.storyId === story.id);
    if (existingSession) {
      navigate(buildPath('play', { sessionId: existingSession.id }));
      return;
    }
    await startFreshSession(story);
  };

  return (
    <AppShellGlobal title="Histórias" eyebrow="Publicadas">
      <ActivePersonaBar>
        <span>
          {activeCharacter ? (
            <>
              Personagem ativo: <strong>{activeCharacter.name}</strong> ({activeCharacter.role})
            </>
          ) : (
            'Nenhum personagem selecionado — usando perfil padrão'
          )}
        </span>
        <ButtonGlobal
          label={activeCharacter ? 'Trocar personagem' : 'Criar personagem'}
          onClick={() => navigate(buildPath('profile'))}
        />
      </ActivePersonaBar>

      {openError ? (
        <ActivePersonaBar role="alert">
          <span>{openError}</span>
          <ButtonGlobal label="Fechar" onClick={() => setOpenError(null)} />
        </ActivePersonaBar>
      ) : null}

      <FilterBar>
        <SearchInput
          type="search"
          aria-label="Buscar histórias"
          placeholder="Buscar história publicada..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </FilterBar>

      {loading ? (
        <EmptyState>Carregando histórias...</EmptyState>
      ) : publishedStories.length === 0 ? (
        <EmptyState>
          <span>Nenhuma história publicada ainda.</span>
          <ButtonGlobal
            label="Criar e publicar no Estúdio"
            variant="primary"
            onClick={() => navigate(buildPath('studio'))}
          />
        </EmptyState>
      ) : (
        <Grid>
          {publishedStories.map((story) => {
            const activeSession = sessions.find((s) => s.storyId === story.id);
            const isOpening = openingStoryId === story.id;

            return (
              <StoryCard
                key={story.id}
                role="button"
                tabIndex={0}
                onClick={() => void handleOpenStoryChat(story)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    void handleOpenStoryChat(story);
                  }
                }}
              >
                <CardHeader>
                  <TagGlobal tone="neutral">{story.blueprint.genre}</TagGlobal>
                  {activeSession ? (
                    <TagGlobal tone="teal">Turno {activeSession.turnCount}</TagGlobal>
                  ) : (
                    <TagGlobal tone="gold">v{story.version}</TagGlobal>
                  )}
                </CardHeader>

                {story.coverImage ? (
                  <StoryCover src={story.coverImage} alt={`Capa de ${story.title}`} />
                ) : null}

                <StoryTitle>{story.title}</StoryTitle>
                <StorySubtitle>{story.subtitle}</StorySubtitle>

                <CardFooter>
                  <span>
                    {isOpening
                      ? 'Abrindo chat...'
                      : activeSession
                        ? 'Continuar conversa →'
                        : `Entrar · por ${story.authorName}`}
                  </span>

                  {activeSession ? (
                    <FooterMiniBtn
                      type="button"
                      disabled={Boolean(openingStoryId)}
                      onClick={(e) => {
                        e.stopPropagation();
                        void startFreshSession(story);
                      }}
                    >
                      Nova partida
                    </FooterMiniBtn>
                  ) : null}
                </CardFooter>
              </StoryCard>
            );
          })}
        </Grid>
      )}
    </AppShellGlobal>
  );
}
