import AppNavbar from './components/AppNavbar';
import AppFooter from './components/AppFooter';
import BrandLogo from './components/BrandLogo';

export default function App() {
  return (
    <>
      <AppNavbar />
      <main className="container py-5">
        <section className="row align-items-center g-4">
          <div className="col-lg-6">
            <h1>Economize em cada compra</h1>
            <p className="lead text-secondary">Compare preços, organize sua lista e encontre o mercado mais vantajoso perto de você.</p>
            <a href="/comparar" className="btn btn-primary btn-lg">Comparar agora</a>
          </div>
          <div className="col-lg-6 text-center">
            <div className="bg-mint rounded-4 p-5 d-inline-block">
              <BrandLogo variant="vertical" height={180} />
            </div>
          </div>
        </section>
        <div className="card mt-5" style={{ maxWidth: 360 }}>
          <div className="card-body d-flex justify-content-between align-items-center">
            <span>Arroz 5 kg</span>
            <span className="price price-best">R$ 24,90</span>
          </div>
        </div>
      </main>
      <AppFooter />
    </>
  );
}
