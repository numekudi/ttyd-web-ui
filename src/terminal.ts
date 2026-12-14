declare global {
  interface Window {
    term?: {
      input(data: string): void;
      focus(): void;
      fit(): void;
      modes: { applicationCursorKeysMode: boolean };
    };
  }
}

export type Modifier = '' | 'Ctrl' | 'Alt';

export function encode(data: string, modifier: Modifier) {
  if (modifier === 'Alt') return '\x1b' + data;
  if (modifier === 'Ctrl' && /^[a-z@-\x5f ]$/.test(data))
    return String.fromCharCode(data.charCodeAt(0) & 31);
  return data;
}

export function cursor(code: string, modifier: Modifier) {
  const prefix = window.term?.modes.applicationCursorKeysMode ? 'O' : '[';
  const sequence = modifier ? '[1;' + (modifier === 'Ctrl' ? '5' : '3') : prefix;
  return '\x1b' + sequence + code;
}
