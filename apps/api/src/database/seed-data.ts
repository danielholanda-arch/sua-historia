import type { IGameSession, IStory, IUserProfile } from '@storyforge/shared';

export const DEFAULT_PROFILE: IUserProfile = {
  id: 'user-local-1',
  displayName: 'Daniel Holanda',
  handle: '@daniel',
  bio: 'Criador de mundos persistentes e narrativas com consequências reais.',
  favoriteGenre: 'Fantasia medieval',
  characters: [],
  preferences: {
    narrativeDensity: 'balanced',
    responseTokens: 800,
    showSuggestedActions: true,
    showEngineEvents: false,
  },
};

export const DEFAULT_STORIES: IStory[] = [
  {
    id: 'story-sono-palido',
    title: 'A Praga do Sono Pálido',
    subtitle: 'Traição na corte, uma droga proibida e um reino à beira do colapso.',
    authorName: 'Storyforge Studio',
    premisePrompt:
      'Uma fantasia medieval começa quando o protagonista descobre uma traição amorosa. Ele pode perdoar, fugir, confrontar ou agir de outra forma. Depois, uma droga causa uma epidemia no reino e uma conspiração ameaça o trono. Quero personagens autônomos, consequências permanentes e um final coerente, mesmo que o protagonista fracasse ou abandone a missão.',
    status: 'published',
    version: 1,
    estimatedMinutes: 45,
    tags: ['Fantasia medieval', 'Intriga política', 'Mundo persistente'],
    updatedAt: '2026-11-15T20:00:00.000Z',
    blueprint: {
      genre: 'Fantasia medieval',
      tone: 'Sombrio, político e realista',
      openingHook: 'Traição amorosa descoberta com uma carta selada no salão',
      globalCrisis: 'Epidemia do Sono Pálido causada por comércio clandestino em Arthen',
      politicalPlot: 'Conspiração silenciosa visando enfraquecer o trono antes do inverno',
      rules: [
        {
          id: 'rule-1',
          label: 'Mortes permanentes',
          description: 'Personagens mortos não retornam sem regra explícita do universo.',
        },
        {
          id: 'rule-2',
          label: 'Sem trilho obrigatório',
          description: 'O jogador pode ignorar a trama principal e seguir outro rumo.',
        },
        {
          id: 'rule-3',
          label: 'Conhecimento limitado',
          description: 'NPCs e jogador só sabem o que testemunharam ou receberam por canal plausível.',
        },
        {
          id: 'rule-4',
          label: 'Fim adaptativo',
          description: 'O desfecho reflete apenas conflitos e condições efetivamente resolvidos.',
        },
      ],
      characters: [
        {
          id: 'char-elena',
          name: 'Elena de Valen',
          role: 'Confidente',
          motivation: 'Proteger a própria família da chantagem de um rival da corte.',
          initialLocationId: 'loc-salao',
          isAlive: true,
        },
        {
          id: 'char-rei',
          name: 'Rei Aldric III',
          role: 'Monarca',
          motivation: 'Manter a estabilidade do trono diante da escassez e da desconfiança.',
          initialLocationId: 'loc-cidadela',
          isAlive: true,
        },
      ],
      locations: [
        {
          id: 'loc-salao',
          name: 'Salão de Pedra',
          region: 'Valen',
          description: 'Ala residencial da nobreza onde segredos circulam em voz baixa.',
        },
        {
          id: 'loc-cidadela',
          name: 'Cidadela Real',
          region: 'Valen',
          description: 'Sede da corte, guardas reais e conselhos de emergência.',
        },
        {
          id: 'loc-arthen',
          name: 'Região de Arthen',
          region: 'Arthen',
          description: 'Província comercial fronteiriça atingida primeiro pelo Sono Pálido.',
        },
      ],
      acts: [
        {
          number: 1,
          roman: 'I',
          title: 'O gatilho inicial',
          summary: 'Descoberta da traição, vínculos iniciais e decisões livres sem caminho imposto.',
        },
        {
          number: 2,
          roman: 'II',
          title: 'O mundo se transforma',
          summary: 'A epidemia cresce em Arthen e alianças mudam mesmo sem sua presença.',
        },
        {
          number: 3,
          roman: 'III',
          title: 'Consequências e conclusão',
          summary: 'Resolução dos conflitos acessíveis, sucesso, exílio ou finais inesperados.',
        },
      ],
      events: [
        {
          id: 'epidemia-arthen',
          title: 'A Praga do Sono Pálido',
          kind: 'world_event',
          importance: 'core',
          inevitability: 'preventable',
          triggerMinWorldDay: 76,
          regions: ['Arthen'],
          discoveryMode: 'contextual',
          summary: 'Substância adulterada provoca colapso nas vilas e fecha rotas de comércio.',
        },
      ],
    },
  },
];

export const DEFAULT_SESSIONS: IGameSession[] = [
  {
    id: 'session-demo-trono',
    storyId: 'story-sono-palido',
    storyTitle: 'A Praga do Sono Pálido',
    storyVersion: 1,
    protagonistRole: 'Conde de Valen',
    status: 'active',
    turnCount: 7,
    updatedAt: '2026-11-15T21:15:00.000Z',
    worldState: {
      worldDay: 72,
      currentAct: 1,
      currentLocation: 'Salão de Pedra',
      region: 'Valen',
      activeCrises: ['Tensão crescente nas rotas de Arthen'],
      canonicalFacts: [
        'Elena enviou uma carta selada com informações sobre sua posição.',
        'Os guardas da Cidadela mantêm protocolo de alerta moderado.',
      ],
      playerKnownFacts: [
        'Elena admitiu a traição alegando proteger a própria família.',
        'Você ainda não sabe quem a pressionou.',
      ],
    },
    characters: [
      {
        characterId: 'char-elena',
        name: 'Elena de Valen',
        role: 'Confidente',
        status: 'healthy',
        trustLevel: -35,
        locationName: 'Salão de Pedra',
        knownFacts: ['Sabe quem a chantageou', 'Teme pela segurança da família'],
      },
      {
        characterId: 'char-rei',
        name: 'Rei Aldric III',
        role: 'Monarca',
        status: 'healthy',
        trustLevel: 20,
        locationName: 'Cidadela Real',
        knownFacts: ['Recebeu relatos iniciais de escassez em Arthen'],
      },
    ],
    plotThreads: [
      {
        id: 'thread-traicao',
        title: 'A carta selada no salão',
        status: 'active',
        visibility: 'known',
      },
      {
        id: 'thread-epidemia',
        title: 'Rumores sobre uma substância em Arthen',
        status: 'active',
        visibility: 'rumor',
      },
    ],
    suggestedActions: [
      'Eu quero perdoá-la e pedir que explique por que me traiu.',
      'Eu quero ir embora e recomeçar longe daqui.',
      'Quero solicitar uma audiência com o rei e negociar proteção em troca de informações.',
    ],
    turns: [
      {
        id: 'turn-6',
        turnNumber: 6,
        speaker: 'system',
        text: 'Sessão iniciada como Conde de Valen · Ato I — O gatilho inicial.',
        timestamp: '2026-11-15T21:10:00.000Z',
      },
      {
        id: 'turn-7',
        turnNumber: 7,
        speaker: 'narrator',
        text: 'Você encontra a pessoa em quem mais confiava saindo discretamente do salão com uma carta selada. Ao ser confrontada, Elena admite que revelou sua posição a um rival.\n\n“Eu precisava proteger minha família”, ela diz, evitando seu olhar.',
        timestamp: '2026-11-15T21:15:00.000Z',
      },
    ],
  },
];
