import { Logo } from "../components/common/Logo";
import { WeeklyListPreview } from "../components/comparison/WeeklyListPreview";
import "./AuthLayout.css";

export function AuthLayout({ children }) {
    return (
        <div className="auth-layout">
            <aside className="auth-showcase">
                <div>
                    <Logo variant="white" height={34} />
                </div>

                <div className="auth-showcase-body">
                    <h1 className="auth-showcase-title">Economize em cada compra.</h1>
                    <p className="auth-showcase-subtitle">
                        Compare preços, organize sua lista e encontre o mercado mais
                        vantajoso perto de você.
                    </p>

                    <WeeklyListPreview />
                </div>

                <div />
            </aside>

            <main className="auth-main">
                <div className="auth-mobile-header">
                    <Logo variant="color" height={32} />
                </div>

                <div className="auth-content">{children}</div>

                <footer className="auth-footer">
                    © 2026 Comparaí · Termos de uso · Privacidade
                </footer>
            </main>
        </div>

    )

}