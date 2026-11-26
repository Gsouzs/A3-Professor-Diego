import horizontal from '../assets/brand/comparai-horizontal.svg';
import horizontalDark from '../assets/brand/comparai-horizontal-dark-bg.svg';
import horizontalWhite from '../assets/brand/comparai-horizontal-white.svg';
import horizontalBlack from '../assets/brand/comparai-horizontal-black.svg';
import horizontalGreen from '../assets/brand/comparai-horizontal-green.svg';
import vertical from '../assets/brand/comparai-vertical.svg';
import verticalDark from '../assets/brand/comparai-vertical-dark-bg.svg';
import symbol from '../assets/brand/comparai-symbol.svg';
import symbolDark from '../assets/brand/comparai-symbol-dark-bg.svg';
import symbolCompact from '../assets/brand/comparai-symbol-compact.svg';
import wordmark from '../assets/brand/comparai-wordmark.svg';
import wordmarkDark from '../assets/brand/comparai-wordmark-dark-bg.svg';

/**
 * Logo oficial do Comparaí.
 *
 * variant: 'horizontal' | 'vertical' | 'symbol' | 'symbol-compact' | 'wordmark'
 * theme:   'light' (fundo claro) | 'dark' (fundo escuro) | 'white' | 'black' | 'green'
 *          (white/black/green existem apenas para a horizontal)
 * height:  altura em px (a largura acompanha a proporção)
 */
const SOURCES = {
  horizontal: { light: horizontal, dark: horizontalDark, white: horizontalWhite, black: horizontalBlack, green: horizontalGreen },
  vertical: { light: vertical, dark: verticalDark },
  symbol: { light: symbol, dark: symbolDark },
  'symbol-compact': { light: symbolCompact, dark: symbolCompact },
  wordmark: { light: wordmark, dark: wordmarkDark },
};

const MIN_HEIGHT = { horizontal: 24, vertical: 48, symbol: 20, 'symbol-compact': 20, wordmark: 18 };

export default function BrandLogo({ variant = 'horizontal', theme = 'light', height = 36, className = '', ...rest }) {
  const set = SOURCES[variant] ?? SOURCES.horizontal;
  const src = set[theme] ?? set.light;
  const h = Math.max(height, MIN_HEIGHT[variant] ?? 20);
  return (
    <img
      src={src}
      alt="Comparaí"
      height={h}
      style={{ height: h }}
      className={`brand-logo ${className}`.trim()}
      draggable={false}
      {...rest}
    />
  );
}
