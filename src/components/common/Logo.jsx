import logoColor from "../../assets/brand/logo/horizontal/comparai-horizontal.svg";
import logoWhite from "../../assets/brand/logo/monochrome/comparai-horizontal-white.svg";
import symbolColor from "../../assets/brand/logo/symbol/comparai-symbol.svg";

const LOGO_VARIANTS = {
  color: logoColor,
  white: logoWhite,
  symbol: symbolColor,
};

export function Logo({ variant = "color", alt = "Logo", height = 34 }) {
    const logoSrc = LOGO_VARIANTS[variant] || logoColor;
    
    const isSymbolVariant = variant === "symbol";

    const safeHeight = isSymbolVariant ? Math.max(height, 24) : Math.max(height, 26);

    return (
        <img
            src={logoSrc}
            alt={alt}
            style={{ height: `${safeHeight}px`, width: "auto", display: "block", userSelect: "none" }}
        />
    );
}