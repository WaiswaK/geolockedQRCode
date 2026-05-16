export interface BrowserLocation {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}

export async function getBrowserLocation(): Promise<BrowserLocation> {
  if (!("geolocation" in navigator)) {
    throw new Error("This browser does not support location services.");
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: position.coords.accuracy
        });
      },
      (error) => {
        reject(new Error(error.message || "Unable to read your location."));
      },
      {
        enableHighAccuracy: true,
        timeout: 15_000,
        maximumAge: 0
      }
    );
  });
}
