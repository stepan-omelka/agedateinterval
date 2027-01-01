import { DOCUMENT, Service, inject } from '@angular/core';
import type { Verdict } from './verdict';

const WIDTH = 1080;
const HEIGHT = 1920;
const CARD = { x: 80, y: 430, width: 920, height: 1060, radius: 72 };
const TEXT_WIDTH = CARD.width - 2 * 64;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

type TextStyle = { size: number; weight: number; color: string; letterSpacing?: number };

/**
 * Draws the story image of a couple, in the look of the API's image for one age
 * (api/src/story/story-image.ts). In the browser, because the 5,356 possible couples are too many
 * to draw at build time.
 */
@Service()
export class StoryPainter {
  private readonly document = inject(DOCUMENT);

  async paint(verdict: Verdict): Promise<Blob> {
    const canvas = this.document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('This browser has no 2D canvas.');
    }
    draw(context, verdict, this.document.location.host);
    return new Promise((resolve, reject) =>
      canvas.toBlob(
        blob => (blob ? resolve(blob) : reject(new Error('The canvas gave no image.'))),
        'image/png',
      ),
    );
  }
}

function draw(context: CanvasRenderingContext2D, verdict: Verdict, host: string): void {
  const background = context.createLinearGradient(200, 0, 880, HEIGHT);
  background.addColorStop(0, '#ec4899');
  background.addColorStop(1, '#8b5cf6');
  context.fillStyle = background;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.save();
  context.shadowColor = 'rgba(15, 23, 42, 0.25)';
  context.shadowBlur = 64;
  context.shadowOffsetY = 24;
  context.fillStyle = 'white';
  context.beginPath();
  context.roundRect(CARD.x, CARD.y, CARD.width, CARD.height, CARD.radius);
  context.fill();
  context.restore();

  const write = (text: string, baseline: number, style: TextStyle) =>
    writeLine(context, text, baseline, style);

  write('Agedate', 350, { size: 84, weight: 900, color: 'white' });
  write('THE VERDICT', 550, { size: 36, weight: 700, color: '#db2777', letterSpacing: 6 });
  write(`${verdict.a} & ${verdict.b}`, 760, { size: 190, weight: 900, color: '#1e293b' });
  write(verdict.emoji, 965, { size: 140, weight: 400, color: '#1e293b' });
  write(verdict.title, 1100, { size: 76, weight: 900, color: '#1e293b' });
  const line = { size: 42, weight: 500, color: '#475569' };
  setStyle(context, line);
  wrap(context, verdict.line).forEach((text, index) => write(text, 1185 + index * 58, line));
  write('Half your age plus seven', 1425, { size: 34, weight: 500, color: '#64748b' });
  write(host, 1600, { size: 38, weight: 700, color: 'rgba(255, 255, 255, 0.85)' });
}

/** Writes `text` centered, in a smaller size when it would not fit on the card. */
function writeLine(
  context: CanvasRenderingContext2D,
  text: string,
  baseline: number,
  style: TextStyle,
): void {
  setStyle(context, style);
  const { width } = context.measureText(text);
  if (width > TEXT_WIDTH) {
    setStyle(context, { ...style, size: Math.floor((style.size * TEXT_WIDTH) / width) });
  }
  context.fillText(text, WIDTH / 2, baseline);
}

function setStyle(
  context: CanvasRenderingContext2D,
  { size, weight, color, letterSpacing = 0 }: TextStyle,
): void {
  context.font = `${weight} ${size}px ${FONT}`;
  context.textAlign = 'center';
  context.letterSpacing = `${letterSpacing}px`;
  context.fillStyle = color;
}

/** Splits `text` into lines that fit on the card in the context's current font. */
function wrap(context: CanvasRenderingContext2D, text: string): string[] {
  return text.split(' ').reduce<string[]>((lines, word) => {
    const longer = [...lines.slice(-1), word].join(' ');
    return lines.length > 0 && context.measureText(longer).width <= TEXT_WIDTH
      ? [...lines.slice(0, -1), longer]
      : [...lines, word];
  }, []);
}
