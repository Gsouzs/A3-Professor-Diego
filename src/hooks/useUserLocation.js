import { useEffect, useState } from "react";

export function useUserLocation() {

    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {

        if (!navigator.geolocation) {
            console.error("Esse navegador não suporta geolocalização. Gentileza inserir manualmente o endereço.");
            setError("Esse navegador não suporta geolocalização. Gentileza inserir manualmente o endereço.");
            setLoading(false);
            return;
        }
        else {
            
            
            const options = {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
            
            const onSuccess = (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                })
                setLoading(false);
            }
            
            const onError = (error) => {
                setError("Não foi possível obter a localização. Gentileza inserir manualmente o endereço.");
                setLoading(false);
            }

            navigator.geolocation.getCurrentPosition(onSuccess, onError, options);
        
        }
    }, []
    
)
    return { location, loading, error };
}