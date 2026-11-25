import "./WeeklyListPreview.css";

const DEFAULT_MARKETS = [
  { id: 1, name: "Mercado A", distance: 2.5, price: 192.99 },
  { id: 2, name: "Mercado B", distance: 3.0, price: 212.49 },
  { id: 3, name: "Mercado C", distance: 2.0, price: 219.99 },
];

function formatPrice(price) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
}

export function WeeklyListPreview({
    title = "Lista Semanal",
    markets = DEFAULT_MARKETS,
}) {

    const topMarkets = [...markets].sort((a, b) => a.price - b.price).slice(0, 3);

    const lowestPrice = topMarkets[0]?.price ?? 0;
    const highestPrice = topMarkets[topMarkets.length - 1]?.price ?? 0;

    const savings = highestPrice - lowestPrice;
    const itemCount = Math.round(lowestPrice / 15);

    return (
        <div className="preview-card">
        <div className="preview-header">
            <div>
            <h3 className="preview-title">{title}</h3>
            <span className="preview-subtitle">
                {itemCount} itens · comparada em {topMarkets.length} mercados
            </span>
            </div>
            <span className="preview-badge-updated">Atualizada agora</span>
        </div>

        <div className="preview-market-list">
            {topMarkets.map((market, index) => {
            const isBest = index === 0;

            return (
                <div
                key={market.id}
                className={`preview-market-item ${isBest ? "is-best" : ""}`}
                >
                <div className="preview-market-info">
                    <span className="preview-rank">{index + 1}</span>
                    <div>
                    <div className="preview-market-name">{market.name}</div>
                    <div className="preview-market-distance">{market.distance} km</div>
                    </div>
                </div>

                {isBest && (
                    <span className="preview-badge-amber">Melhor preço</span>
                )}

                <span className="preview-price">
                    {formatPrice(market.price)}
                </span>
                </div>
            );
            })}
        </div>

        <div className="preview-footer">
            <span>Você economiza nesta compra</span>
            <span className="preview-savings">{formatPrice(savings)}</span>
        </div>
        </div>
    )
}