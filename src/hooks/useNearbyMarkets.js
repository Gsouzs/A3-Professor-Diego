import { useState, useEffect } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';


function calculateDistanceKm(lat1, lon1, lat2, lon2) { // Haversine 2 * R * asin(sqrt(sin((lat2 - lat1) / 2)^2 + cos(lat1) * cos(lat2) * sin((lon2 - lon1) / 2)^2))
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371; // Raio terra

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Number((R * c).toFixed(1));
}


function getInitials(name) {
    const clean = name.replace(/supermercado|mercado|hipermercado|[-–—]/gi, ' ').trim();
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 2){
        return (words[0][0] + words[1][0]).toUpperCase();
    } else {
        return (words[0].slice(0,2) || 'MC').toUpperCase();
    }
}

function getSimulatedBasketPrice(id, index) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }

    const base = 185 + (Math.abs(hash + index * 17) % 42);
    const cents = (Math.abs(hash) % 90) + 10;
    return Number(`${base}.${cents}`);
}


export function useNearbyMarkets(location) {

    const placesLib = useMapsLibrary('places');
    const geocodingLib = useMapsLibrary('geocoding');

    const [markets, setMarkets] = useState([]);
    const [userAddress, setUserAddress] = useState("Aguardando localização do usuário...");
    const [loadingMarkets, setLoadingMarkets] = useState(false);
    const [marketsError, setMarketsError] = useState(null);

    useEffect(() => {
        if (!placesLib || !location) {
            return;
        }

        setLoadingMarkets(true);
        setMarketsError(null);


        async function fetchMarkets() {
            setLoadingMarkets(true);
            setMarketsError(null);

            try {
                const request = {
                    fields: [
                        'id',
                        'displayName',
                        'formattedAddress',
                        'location',
                        'rating',
                        'userRatingCount',
                        'regularOpeningHours'
                    ],
                    locationRestriction: { center: location, radius: 3000 },
                    includedPrimaryTypes: ['supermarket'],
                    maxResultCount: 10,
                    language: 'pt-BR'
                };

                const { places } = await placesLib.Place.searchNearby(request);
                
                const todayIndex = (new Date().getDay() + 6) % 7;

                const formattedMarkets = (places || [])
                    .map((place, index) => ({
                        id: place.id,
                        name: place.displayName,
                        address: place.formattedAddress,
                        location: {
                            lat: place.location.lat(),
                            lng: place.location.lng(),
                        },
                        rating: place.rating || null,
                        ratingCount: place.userRatingCount || 0,
                        todayHours: place.regularOpeningHours?.weekdayDescriptions?.[todayIndex] || null,
                        distanceKm: calculateDistanceKm(
                            location.lat,
                            location.lng,
                            place.location.lat(),
                            place.location.lng()
                        ),
                        initials: getInitials(place.displayName),
                        estimatedTotal: getSimulatedBasketPrice(place.id, index)
                    }))
                    .sort((a, b) => a.distanceKm - b.distanceKm);

                const minPrice = Math.min(...formattedMarkets.map((m) => m.estimatedTotal));
                const withBestFlag = formattedMarkets
                .map((m) => ({
                    ...m,
                    isBestPrice: m.estimatedTotal === minPrice,
                }))
                .sort((a, b) => a.distanceKm - b.distanceKm);

                setMarkets(withBestFlag);
            } catch (error) {
                console.error("Erro detalhado do Places:", error);
                setMarketsError("Não foi possível carregar os mercados próximos.");
            } finally {
                setLoadingMarkets(false);
            }
        }

        fetchMarkets();

    }, [placesLib, location]);

    useEffect(() => {
        if (!geocodingLib || !location) {
            return;
        }

        const geocoder = new geocodingLib.Geocoder();
        geocoder.geocode({ location }, (results, status) => {
            if (status === 'OK' && results?.[0]) {
                const shortAddress = results[0].formatted_address
                    .split(',')
                    .slice(0, 2)
                    .join(' · ');
                setUserAddress(shortAddress);
            }
        });
    }, [geocodingLib, location]);

    return { markets, userAddress, loadingMarkets, marketsError };

}