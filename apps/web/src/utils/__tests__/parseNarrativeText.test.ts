import { parseNarrativeText } from '../parseNarrativeText';

describe('parseNarrativeText', () => {
  it('detects speaker lines and inline physical actions or speech', () => {
    const result = parseNarrativeText(
      "O salão fica em silêncio.\n\nDaniel: *abriu a boca* 'Quem mandou você aqui?'",
    );

    expect(result).toHaveLength(2);
    expect(result[0].speaker).toBeUndefined();
    expect(result[1].speaker).toBe('Daniel');
    expect(result[1].segments).toEqual([
      { type: 'action', value: 'abriu a boca' },
      { type: 'text', value: ' ' },
      { type: 'speech', value: 'Quem mandou você aqui?' },
    ]);
  });

  it('also parses pipe and corner bracket dialogue format', () => {
    const result = parseNarrativeText('Winter Bancroft┃｢...Consegui. Saiu um papelzinho.｣');
    expect(result).toHaveLength(1);
    expect(result[0].speaker).toBe('Winter Bancroft');
    expect(result[0].segments).toEqual([
      { type: 'text', value: '...Consegui. Saiu um papelzinho.' },
    ]);
  });

  it('does not misparse narrative sentences with colons or apostrophes inside words', () => {
    const result = parseNarrativeText(
      'A verdade era simples: um copo d\'água não acalmava n\'alma ninguém.\n\nElena: "Você precisa ouvir isso."',
      ['Elena de Valen'],
    );

    expect(result).toHaveLength(2);
    expect(result[0].speaker).toBeUndefined();
    expect(result[0].segments).toEqual([
      {
        type: 'text',
        value: "A verdade era simples: um copo d'água não acalmava n'alma ninguém.",
      },
    ]);
    expect(result[1].speaker).toBe('Elena');
    expect(result[1].segments).toEqual([
      { type: 'speech', value: 'Você precisa ouvir isso.' },
    ]);
  });
});
