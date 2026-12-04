import { useRef } from 'react';
import { ButtonGlobal } from '@/components/buttonGlobal';
import {
  BigInput,
  BigTextarea,
  CharCounter,
  CoverActions,
  CoverPreviewBox,
  CoverUploadRow,
  FieldBlock,
  FieldHeading,
  FieldHelp,
  FieldTitle,
  HiddenFileInput,
  InputShell,
  QuickChip,
  QuickChipRow,
  RequiredMark,
  TextareaFooter,
  TextareaShell,
} from './style';
import type { StoryFormApi } from './types';

const GENRE_SUGGESTIONS = [
  'Drama',
  'Romance',
  'Vida Universitária',
  'Fantasia',
  'Mistério',
  'Sci-Fi',
  'Suspense',
];

const TITLE_MAX = 80;
const SUBTITLE_MAX = 160;

export interface IStepProfileProps {
  form: StoryFormApi;
}

export function StepProfile({ form }: IStepProfileProps) {
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const activeGenres = form.blueprint.genre
    .split('·')
    .map((g) => g.trim().toLocaleLowerCase('pt-BR'))
    .filter(Boolean);

  return (
    <>
      <FieldBlock>
        <FieldHeading>Imagem de capa</FieldHeading>
        <FieldHelp>
          Opcional · Envie uma arte PNG, JPG ou WebP (até 5 MB) para destacar a história no
          catálogo.
        </FieldHelp>

        <CoverUploadRow>
          {form.coverImage ? (
            <CoverPreviewBox src={form.coverImage} alt="Prévia da capa" />
          ) : null}
          <CoverActions>
            <HiddenFileInput
              ref={coverInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              aria-label="Selecionar imagem de capa"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void form.handleUploadCover(file);
                e.target.value = '';
              }}
            />
            <ButtonGlobal
              label={
                form.uploadingCover
                  ? 'Processando...'
                  : form.coverImage
                    ? 'Trocar imagem'
                    : 'Enviar imagem'
              }
              disabled={form.uploadingCover}
              onClick={() => coverInputRef.current?.click()}
            />
            {form.coverImage ? (
              <ButtonGlobal label="Remover capa" onClick={form.removeCoverImage} />
            ) : null}
          </CoverActions>
        </CoverUploadRow>
      </FieldBlock>

      <FieldBlock>
        <FieldTitle htmlFor="storyTitle">
          Título da história <RequiredMark>*</RequiredMark>
        </FieldTitle>
        <FieldHelp>
          Entre 2 e {TITLE_MAX} caracteres. Aparece no catálogo e no cabeçalho do chat.
        </FieldHelp>
        <InputShell>
          <BigInput
            id="storyTitle"
            maxLength={TITLE_MAX}
            value={form.title}
            onChange={(e) => form.setTitle(e.target.value)}
            placeholder="Ex.: Ventos de Setembro em Seul"
          />
          <CharCounter>
            {form.title.length}/{TITLE_MAX}
          </CharCounter>
        </InputShell>
      </FieldBlock>

      <FieldBlock>
        <FieldTitle htmlFor="storySubtitle">
          Apresentação em uma linha <RequiredMark>*</RequiredMark>
        </FieldTitle>
        <FieldHelp>
          Chamada rápida exibida no card da história para apresentar o conflito e o clima.
        </FieldHelp>
        <TextareaShell>
          <BigTextarea
            id="storySubtitle"
            $minHeight={96}
            maxLength={SUBTITLE_MAX}
            value={form.subtitle}
            onChange={(e) => form.setSubtitle(e.target.value)}
            placeholder="Escreva uma descrição curta e envolvente da história..."
          />
          <TextareaFooter>
            <span>
              {form.subtitle.length}/{SUBTITLE_MAX}
            </span>
          </TextareaFooter>
        </TextareaShell>
      </FieldBlock>

      <FieldBlock>
        <FieldTitle htmlFor="bpGenre">
          Gênero e categorias <RequiredMark>*</RequiredMark>
        </FieldTitle>
        <FieldHelp>
          Separe múltiplos gêneros com ponto médio ou selecione atalhos abaixo.
        </FieldHelp>
        <InputShell>
          <BigInput
            id="bpGenre"
            value={form.blueprint.genre}
            onChange={(e) => form.updateField('genre', e.target.value)}
            placeholder="Ex.: Drama · Romance · Vida Universitária"
          />
        </InputShell>
        <QuickChipRow>
          {GENRE_SUGGESTIONS.map((chip) => (
            <QuickChip
              key={chip}
              type="button"
              $active={activeGenres.includes(chip.toLocaleLowerCase('pt-BR'))}
              onClick={() => form.toggleGenreChip(chip)}
            >
              {chip}
            </QuickChip>
          ))}
        </QuickChipRow>
      </FieldBlock>
    </>
  );
}
