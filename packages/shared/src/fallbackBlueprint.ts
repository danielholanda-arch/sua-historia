import type { IStoryBlueprint } from './story.js';

export function buildFallbackBlueprint(prompt: string): IStoryBlueprint {
  const norm = prompt.toLocaleLowerCase('pt-BR');
  const isSciFi = /espa[çc]o|nave|esta[çc][ãa]o|órbita|rob[ôo]|planeta/.test(norm);
  const isNoir = /detetive|crime|porto|pol[íi]cia|mist[ée]rio|investig/.test(norm);

  const genre = isSciFi
    ? 'Ficção científica'
    : isNoir
      ? 'Noir investigativo'
      : 'Fantasia medieval';

  const hasEpidemic = /epidemia|praga|doen[çc]a|droga|v[íi]rus/.test(norm);
  const hasConspiracy = /conspira|trono|rei|corte|pol[íi]tica|golpe/.test(norm);
  const hasBetrayal = /trai[çc][ãa]o|segredo|carta|mentira/.test(norm);

  return {
    genre,
    tone: 'Imersivo, coerente e orientado a consequências',
    openingHook: hasBetrayal
      ? 'Descoberta de uma traição pessoal que muda alianças iniciais'
      : 'Evento catalisador em cena aberta com múltiplas escolhas possíveis',
    globalCrisis: hasEpidemic
      ? 'Crise regional progressiva que avança independente do protagonista'
      : 'Transformação gradual do cenário que pressiona facções locais',
    politicalPlot: hasConspiracy
      ? 'Disputa silenciosa de poder nos bastidores da liderança'
      : 'Interesses conflitantes entre personagens autônomos',
    rules: [
      {
        id: 'rule-gen-1',
        label: 'Mortes permanentes',
        description: 'Personagens eliminados não retornam sem justificativa prevista.',
      },
      {
        id: 'rule-gen-2',
        label: 'Sem trilho obrigatório',
        description: 'O jogador pode recusar missões ou seguir outro caminho.',
      },
      {
        id: 'rule-gen-3',
        label: 'Conhecimento contextual',
        description: 'Notícias chegam apenas por canais plausíveis (relatos, rumores, viagens).',
      },
      {
        id: 'rule-gen-4',
        label: 'Fim adaptativo',
        description: 'Conclusão gerada com base nos fatos confirmados da sessão.',
      },
    ],
    characters: [
      {
        id: 'char-gen-1',
        name: 'Elena de Valen',
        role: 'Aliada incerta',
        motivation: 'Equilibrar lealdade pessoal e sobrevivência.',
        initialLocationId: 'loc-gen-1',
        isAlive: true,
      },
      {
        id: 'char-gen-2',
        name: 'Conselheiro Marek',
        role: 'Figura de autoridade',
        motivation: 'Preservar a ordem mesmo com decisões impopulares.',
        initialLocationId: 'loc-gen-2',
        isAlive: true,
      },
    ],
    locations: [
      {
        id: 'loc-gen-1',
        name: 'Ponto de Partida',
        region: 'Região Central',
        description: 'Local onde o conflito inicial se manifesta.',
      },
      {
        id: 'loc-gen-2',
        name: 'Sede do Poder',
        region: 'Região Central',
        description: 'Centro administrativo onde decisões afetam toda a província.',
      },
    ],
    acts: [
      {
        number: 1,
        roman: 'I',
        title: 'O gatilho inicial',
        summary: 'Apresentação dos vínculos e decisão livre diante do primeiro conflito.',
      },
      {
        number: 2,
        roman: 'II',
        title: 'O mundo se transforma',
        summary: 'Crises externas evoluem e geram repercussões mesmo longe do jogador.',
      },
      {
        number: 3,
        roman: 'III',
        title: 'Consequências e conclusão',
        summary: 'Desfecho condicionado ao estado real do mundo e das alianças.',
      },
    ],
    events: [
      {
        id: 'evt-gen-1',
        title: hasEpidemic ? 'Avanço da crise regional' : 'Ponto de virada no mundo',
        kind: 'world_event',
        importance: 'core',
        inevitability: 'preventable',
        triggerMinWorldDay: 30,
        regions: ['Região Central'],
        discoveryMode: 'contextual',
        summary: 'Acontecimento central que pode ser investigado, mitigado ou ignorado.',
      },
    ],
    stats: [],
    keywordBook: [],
    commands: [],
  };
}
