const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION = 900;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível ler a imagem selecionada.'));
      }
    };
    reader.onerror = () => reject(new Error('Falha ao carregar o arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

function compressDataUrl(rawUrl: string): Promise<string> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined' || typeof document === 'undefined') {
      resolve(rawUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width || 1, img.height || 1));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL('image/webp', 0.86));
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

/** Valida imagem (PNG/JPG/WebP até 5 MB) e otimiza antes de salvar como DataURL. */
export async function processCoverImageUpload(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem válido (PNG, JPG ou WebP).');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('A imagem ultrapassa o limite máximo de 5 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  if (import.meta.env.MODE === 'test') {
    return rawDataUrl;
  }
  return compressDataUrl(rawDataUrl);
}
