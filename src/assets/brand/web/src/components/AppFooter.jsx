import BrandLogo from './BrandLogo';

/** Exemplo: rodapé em fundo escuro usando a versão para fundos escuros. */
export default function AppFooter() {
  return (
    <footer className="py-5 mt-5" style={{ background: 'var(--cmp-ink)' }}>
      <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
        <BrandLogo variant="horizontal" theme="dark" height={32} />
        <small style={{ color: '#AEB6C0' }}>© {new Date().getFullYear()} Comparaí. Economize no mercado.</small>
      </div>
    </footer>
  );
}
