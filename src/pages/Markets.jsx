import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps' 
import { useUserLocation } from '../hooks/useUserLocation';
import { useNearbyMarkets } from '../hooks/useNearbyMarkets';
import "./Markets.css";

import pinIcon from '../assets/icons/pin.svg';
import chevronDownIcon from '../assets/icons/chevron-down.svg';
import cartIcon from '../assets/icons/cart.svg';
import crosshairIcon from '../assets/icons/crosshair.svg';

function MarketsContent ({ location, loading, error }) {
    const { markets, userAddress, loadingMarkets, marketsError } = useNearbyMarkets(location);
    console.log({ userAddress, markets, loadingMarkets, marketsError });

    return (

        <div className="markets-container">
                <div className="markets-map-container">
                    {loading && <p>Carregando mapa...</p>}
                    {error && <p className="error">{error}</p>}
                    {location && (
                        <Map
                            style={{ width: '100%', height: '100%' }}
                            defaultCenter={{ lat: location.lat, lng: location.lng }}
                            defaultZoom={15}
                            mapId="markets-map"
                            disableDefaultUI={true}

                        >
                            <AdvancedMarker
                                position={{ lat: location.lat, lng: location.lng }}                            
                            >
                                <div className="user-location-marker" />
                            </AdvancedMarker>
                        </Map>
                    )}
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