/** Room for the name on the can, in % of the can's width. */
const TEXT_WIDTH = 74;
const LETTER_WIDTH = 0.6; // average for Fredoka, relative to the font size
const LARGEST = 12.5;
const SMALLEST = 5.5;
const STEP = 0.5;

function countLines(text: string, perLine: number): number {
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/)) {
    if (word.length > perLine) return Infinity;
    if (used && used + 1 + word.length > perLine) {
      lines += 1;
      used = word.length;
    } else {
      used += (used ? 1 : 0) + word.length;
    }
  }
  return lines;
}

/** Largest font size, in % of the can's width, that fits the text in `maxLines` without breaking a word. */
export function canTextSize(text: string, maxLines: number): number {
  for (let size = LARGEST; size > SMALLEST; size -= STEP) {
    if (countLines(text.trim(), Math.floor(TEXT_WIDTH / (LETTER_WIDTH * size))) <= maxLines) return size;
  }
  return SMALLEST;
}
