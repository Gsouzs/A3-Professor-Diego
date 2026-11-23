
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

let placesLibraryPromise = null;

export async function getPlacesLibrary() {
  if (!placesLibraryPromise) {
    setOptions({
      key: API_KEY,
      v: "weekly",
    });

    placesLibraryPromise = importLibrary("places");
  }

  return placesLibraryPromise;
}

// Obtém a localização atual do usuário
export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  });
}

// Pesquisa supermercados próximos
export async function searchNearbySupermarkets(
  latitude,
  longitude,
  radius = 5000
) {
  const { Place } = await getPlacesLibrary();

  const request = {
    fields: [
      "id",
      "displayName",
      "formattedAddress",
      "location",
      "googleMapsURI",
    ],
    locationRestriction: {
      center: {
        lat: latitude,
        lng: longitude,
      },
      radius,
    },
    includedPrimaryTypes: ["supermarket"],
    maxResultCount: 5,
  };

  const { places } = await Place.searchNearby(request);

  return places;
}
