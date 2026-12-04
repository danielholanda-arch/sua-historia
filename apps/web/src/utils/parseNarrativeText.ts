export interface INarrativeSegment {
  type: 'text' | 'action' | 'speech';
  value: string;
}

export interface INarrativeParagraph {
  speaker?: string;
  segments: INarrativeSegment[];
}

const NON_SPEAKER_STARTERS = new Set([
  'a',
  'as',
  'o',
  'os',
  'um',
  'uma',
  'no',
  'na',
  'nos',
  'nas',
  'em',
  'ao',
  'aos',
  'pelo',
  'pela',
  'com',
  'sem',
  'por',
  'para',
  'entre',
  'sobre',
  'antes',
  'depois',
  'quando',
  'enquanto',
  'mas',
  'porque',
  'porém',
  'então',
  'nota',
  'aviso',
  'regra',
  'obs',
]);

function splitInlineSegments(text: string): INarrativeSegment[] {
  // Captura *ação*, "fala" ou 'fala' (sem confundir apóstrofos dentro de palavras como d'água)
  const regex = /(\*[^*]+\*|"[^"]+"|(?<!\p{L})'[^']+'(?!\p{L}))/gu;
  const parts: INarrativeSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) });
    }
    const token = match[0];
    if (token.startsWith('*') && token.endsWith('*')) {
      parts.push({ type: 'action', value: token.slice(1, -1) });
    } else if (
      (token.startsWith("'") && token.endsWith("'")) ||
      (token.startsWith('"') && token.endsWith('"'))
    ) {
      parts.push({ type: 'speech', value: token.slice(1, -1) });
    }
    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: text }];
}

function isLikelySpeakerName(candidate: string, knownSpeakers?: string[]): boolean {
  const trimmed = candidate.trim();
  if (!trimmed || trimmed.length > 32) return false;

  if (knownSpeakers?.length) {
    const norm = trimmed.toLocaleLowerCase('pt-BR');
    const matchedKnown = knownSpeakers.some((name) => {
      const k = name.trim().toLocaleLowerCase('pt-BR');
      return k === norm || k.includes(norm) || norm.includes(k);
    });
    if (matchedKnown) return true;
  }

  // Deve começar com letra maiúscula
  if (!/^[A-ZÀ-ÖØ-Þ]/.test(trimmed)) return false;

  const words = trimmed.split(/\s+/);
  if (words.length > 4) return false;

  const firstWordLower = words[0].toLocaleLowerCase('pt-BR');
  if (NON_SPEAKER_STARTERS.has(firstWordLower)) return false;

  // Evita frases narrativas curtas terminadas em dois-pontos ("A verdade era simples:")
  const lowercaseWords = words.filter((w) => /^[a-zà-öø-ÿ]/.test(w));
  const connectorWords = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'van', 'von']);
  const nonConnectorLower = lowercaseWords.filter((w) => !connectorWords.has(w));
  if (nonConnectorLower.length > 0) return false;

  return true;
}

export function parseNarrativeText(
  text: string,
  knownSpeakers?: string[],
): INarrativeParagraph[] {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line) => {
    const pipeMatch = line.match(/^([A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]{2,32})┃\s*｢?(.+?)｣?$/);
    if (pipeMatch) {
      return {
        speaker: pipeMatch[1].trim(),
        segments: splitInlineSegments(pipeMatch[2].trim()),
      };
    }

    const speakerMatch = line.match(/^([A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]{2,32}):\s+(.+)$/);
    if (speakerMatch && isLikelySpeakerName(speakerMatch[1], knownSpeakers)) {
      return {
        speaker: speakerMatch[1].trim(),
        segments: splitInlineSegments(speakerMatch[2].trim()),
      };
    }

    return {
      segments: splitInlineSegments(line),
    };
  });
}
