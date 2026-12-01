import { useState, useEffect, useMemo } from 'react';

import { APIProvider, Map, AdvancedMarker, useMap } from '@vis.gl/react-google-maps' 
import { useUserLocation } from '../hooks/useUserLocation';
import { useNearbyMarkets } from '../hooks/useNearbyMarkets';
import "./Markets.css";

import { Link } from 'react-router-dom';

import pinIcon from '../assets/icons/pin.svg';
import chevronDownIcon from '../assets/icons/chevron-down.svg';
import chevronLeftIcon from '../assets/icons/chevron-left.svg';
import cartIcon from '../assets/icons/cart.svg';
import crosshairIcon from '../assets/icons/crosshair.svg';

function MarketsContent ({ location, loading, error }) {
    
    const { markets, userAddress, loadingMarkets, marketsError } = useNearbyMarkets(location);
    // console.log({ userAddress, markets, loadingMarkets, marketsError });
    
    const map = useMap('markets-map');
    const [selectedMarket, setSelectedMarket] = useState(null);

    const [activeFilter, setActiveFilter] = useState('cheapest');
    const [showAll, setShowAll] = useState(false);

    const sortedMarkets = useMemo(() => {
        const copy = [...markets];
        if (activeFilter === 'cheapest') {
            return copy.sort((a, b) => a.estimatedTotal - b.estimatedTotal);
        }
        if (activeFilter === 'closest') {
            return copy.sort((a, b) => a.distanceKm - b.distanceKm);
        }
        if (activeFilter === 'rating') {
            return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }
        return copy;
    }, [markets, activeFilter]);

    const visibleMarkets = showAll ? sortedMarkets : sortedMarkets.slice(0, 5);
        
        function handleSelectMarket(market) {
            setSelectedMarket(market);
            if (map) {
                map.panTo(market.location);
            }
        }

        function handleRecenter() {
            if (map && location) {
                map.panTo(location);
                map.setZoom(15);
            }
        }

    
    useEffect(() => {
        if (markets.length > 0 && selectedMarket === null) {
            setSelectedMarket(sortedMarkets[0]);
        }
    }, [markets, selectedMarket]);

    return (

        <div className="markets-container">
                <div className="markets-map-container">
                    <aside className="markets-sheet-panel">
                        <div className="sheet-drag-handle mobile-only" />

                        <div className="sheet-brand-header desktop-only">
                            <Link to="/inicio" className="sheet-brand-logo">
                                <img className="brand-c-icon" src={chevronLeftIcon} alt="Voltar" width="18" height="18" />
                                <span>Comparaí</span>
                            </Link>
                            <span className="user-avatar-badge">Nome</span>
                        </div>

                        <div className="sheet-title-row">
                            <div>
                                <h2>Mercados próximos</h2>
                                <p className="sheet-subtitle desktop-only">
                                    {markets.length} mercados em até 3 km · lista estimada
                                </p>
                            </div>
                            <button
                                type="button"
                                className="sheet-view-all-link mobile-only"
                                onClick={() => setShowAll((prev) => !prev)}
                            >
                                {showAll ? 'Ver menos' : 'Ver lista'}
                            </button>
                        </div>

                        <div className="sheet-filters">
                            <button
                                type="button"
                                className={`filter-pill ${activeFilter === 'cheapest' ? 'active' : ''}`}
                                onClick={() => setActiveFilter('cheapest')}
                            >
                                Mais barato
                            </button>
                            <button
                                type="button"
                                className={`filter-pill ${activeFilter === 'closest' ? 'active' : ''}`}
                                onClick={() => setActiveFilter('closest')}
                            >
                                Mais perto
                            </button>
                            <button
                                type="button"
                                className={`filter-pill ${activeFilter === 'rating' ? 'active' : ''}`}
                                onClick={() => setActiveFilter('rating')}
                            >
                                Melhor nota
                            </button>
                        </div>

                        {loadingMarkets && (
                            <p className="sheet-feedback">Buscando supermercados próximos...</p>
                        )}
                        {marketsError && (
                            <p className="sheet-feedback error">{marketsError}</p>
                        )}

                        <div className="markets-cards-scroll">
                            {visibleMarkets.map((market) => {
                                const isSelected = selectedMarket?.id === market.id;

                                return (
                                    <article
                                        key={market.id}
                                        className={`market-card ${isSelected ? 'selected' : ''}`}
                                        onClick={() => handleSelectMarket(market)}
                                    >
                                        <div className="market-card-avatar">{market.initials}</div>

                                        <div className="market-card-body">
                                            <div className="market-card-top">
                                                <h3>{market.name}</h3>
                                                {market.isBestPrice && (
                                                    <span className="best-price-badge">Melhor preço</span>
                                                )}
                                            </div>

                                            <p className="market-card-meta">
                                                {market.distanceKm.toString().replace('.', ',')} km
                                                {market.todayHours
                                                    ? ` · ${market.todayHours}`
                                                    : market.rating
                                                    ? ` · ★ ${market.rating}`
                                                    : ''}
                                            </p>

                                            <div className="market-card-bottom">
                                                <Link
                                                    to="/comparar"
                                                    className="market-card-list-link"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    Sua lista
                                                </Link>
                                                <strong
                                                    className={`market-card-price ${
                                                        market.isBestPrice ? 'best' : ''
                                                    }`}
                                                >
                                                    R$ {market.estimatedTotal.toFixed(2).replace('.', ',')}
                                                </strong>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {markets.length > 5 && (
                            <button
                                type="button"
                                className="sheet-footer-more desktop-only"
                                onClick={() => setShowAll((prev) => !prev)}
                            >
                                {showAll ? 'Mostrar menos' : 'Ver todos os mercados'}
                            </button>
                        )}
                    </aside>
                    <header className="markets-top-bar">
                        <div className="markets-address-pill">
                            <span className="address-pin-badge">
                                <img src={pinIcon} alt="" aria-hidden="true" width="16" height="16" />
                            </span>
                            <div className="address-pill-info">
                                <span className="address-pill-label">Sua localização</span>
                                <strong className="address-pill-value">{userAddress}</strong>
                            </div>
                            <Link aria-label="Voltar ao início" className="address-pill-action" to="/inicio">
                                <img src={chevronDownIcon} alt="" width="18" height="18" />
                            </Link>

                        </div>
                    </header>
                    {loading && <p>Carregando mapa...</p>}
                    {error && <p className="error">{error}</p>}
                    {location && (
                        <Map
                            style={{ width: '100%', height: '100%' }}
                            defaultCenter={{ lat: location.lat, lng: location.lng }}
                            defaultZoom={15}
                            id="markets-map"
                            mapId="markets-map"
                            disableDefaultUI={true}

                        >
                            <AdvancedMarker
                                position={{ lat: location.lat, lng: location.lng }}
                            >
                                
                                <div className="user-location-wrapper">
                                <div className="user-location-halo-outer" />
                                <div className="user-location-halo-inner" />
                                <div className="user-location-dot" />
                                </div>

                            </AdvancedMarker>
                                {markets.map((market) => {

                                    const isSelected = selectedMarket?.id === market.id;
                                    const isHighlight = market.isBestPrice || isSelected;

                                    return <AdvancedMarker
                                                key={market.id}
                                                position={market.location}
                                                onClick={() => handleSelectMarket(market)}  
                                                zIndex={isSelected ? 20 : market.isBestPrice ? 15 : 10}
                                            >
                                            <div className={`market-pin-group ${isHighlight ? 'highlight' : ''}`}>
                                                <div className="market-pin-drop">
                                                    <img src={cartIcon} alt="" width="15" height="15" />
                                                </div>
                                                <span className="market-pin-price">
                                                    R$ {Math.round(market.estimatedTotal)}
                                                </span>
                                            </div>
                                            </AdvancedMarker>                        

                                })}
                        </Map>

                    )}
                <div className="map-floating-controls">

                    <button
                        type="button"
                        className="map-recenter-btn"
                        onClick={handleRecenter}
                        aria-label="Centralizar"
                    >
                        <img src={crosshairIcon} alt="" width="20" height="20" />
                    </button>

                </div>
                </div>
            </div>

    )
}


export default function Markets() {

    const { location, loading, error } = useUserLocation();

    return (
        <APIProvider
            apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
            libraries={['places']}
        >
            <MarketsContent 
                error={error} 
                loading={loading} 
                location={location}
            />
        </APIProvider>
    )

}