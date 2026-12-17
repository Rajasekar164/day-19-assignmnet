"use client";

import { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  CircleMarker,
  useMap,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

type Stop = {
  id: number;
  day: number;
  name: string;
  type: string;
  time: string;
  lat: number;
  lng: number;
};

type TravelMode = "driving" | "walking";

type SearchResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

type Hotel = {
  name: string;
  lat: number;
  lng: number;
  distance?: number;
};

type UserPosition = {
  lat: number;
  lng: number;
};

type RouteLeg = {
  distance: number;
  duration: number;
};

const stops: Stop[] = [
  { id: 1, day: 1, name: "Calangute Beach", type: "Beach", time: "9:00 AM", lat: 15.544, lng: 73.755 },
  { id: 2, day: 1, name: "Baga Beach", type: "Beach", time: "12:00 PM", lat: 15.555, lng: 73.751 },
  { id: 3, day: 1, name: "Fort Aguada", type: "Fort", time: "4:00 PM", lat: 15.492, lng: 73.773 },
  { id: 4, day: 2, name: "Basilica of Bom Jesus", type: "Church", time: "9:00 AM", lat: 15.501, lng: 73.911 },
  { id: 5, day: 2, name: "Dona Paula", type: "Viewpoint", time: "12:00 PM", lat: 15.458, lng: 73.805 },
  { id: 6, day: 2, name: "Miramar Beach", type: "Beach", time: "4:00 PM", lat: 15.477, lng: 73.808 },
  { id: 7, day: 3, name: "Anjuna Beach", type: "Beach", time: "9:00 AM", lat: 15.573, lng: 73.741 },
  { id: 8, day: 3, name: "Chapora Fort", type: "Fort", time: "12:00 PM", lat: 15.603, lng: 73.739 },
  { id: 9, day: 3, name: "Vagator Beach", type: "Beach", time: "4:00 PM", lat: 15.597, lng: 73.735 },
];

const hotels: Hotel[] = [
  { name: "Calangute Residency", lat: 15.546, lng: 73.763 },
  { name: "Baga Beach Resort", lat: 15.559, lng: 73.751 },
  { name: "Panaji Comfort Inn", lat: 15.498, lng: 73.827 },
  { name: "Vagator Paradise Hotel", lat: 15.598, lng: 73.744 },
];

const colors = ["#16a34a", "#d97706", "#7c3aed"];

function createIcon(stop: Stop) {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="background:${colors[stop.day - 1]};color:white;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;font-weight:bold;box-shadow:0 2px 6px #555">${stop.id}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

const searchIcon = L.divIcon({
  className: "search-marker",
  html: '<div style="background:#dc2626;color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;font-size:18px;box-shadow:0 2px 6px #555">S</div>',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function FitAllStops() {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds(
      stops.map((stop) => [stop.lat, stop.lng] as [number, number])
    );

    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map]);

  return null;
}

function MapUpdater({ selected }: { selected: Stop }) {
  const map = useMap();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    map.flyTo([selected.lat, selected.lng], 13);
  }, [selected, map]);

  return null;
}

function SearchMapUpdater({
  selectedLocation,
}: {
  selectedLocation: SearchResult | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedLocation) {
      map.flyTo(
        [Number(selectedLocation.lat), Number(selectedLocation.lon)],
        15
      );
    }
  }, [selectedLocation, map]);

  return null;
}

function UserLocationUpdater({
  userPosition,
}: {
  userPosition: UserPosition | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (userPosition) {
      map.flyTo([userPosition.lat, userPosition.lng], 13);
    }
  }, [userPosition, map]);

  return null;
}

function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function ItineraryMap() {
  const [selected, setSelected] = useState<Stop>(stops[0]);
  const [day, setDay] = useState(1);
  const [location, setLocation] = useState("");

  const [route, setRoute] = useState<[number, number][]>([]);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [routeLegs, setRouteLegs] = useState<RouteLeg[]>([]);
  const [routeLoading, setRouteLoading] = useState(false);
  const [travelMode, setTravelMode] = useState<TravelMode>("driving");

  // Destination search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedLocation, setSelectedLocation] =
    useState<SearchResult | null>(null);

  // User location and nearby hotels
  const [userPosition, setUserPosition] =
    useState<UserPosition | null>(null);
  const [nearbyHotels, setNearbyHotels] = useState<Hotel[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationFallback, setLocationFallback] = useState(false);

  const dayStops = stops.filter((s) => s.day === day);

  // Debounced destination search
  useEffect(() => {
    const query = searchQuery.trim();

    if (query.length < 3) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError("");
      setSearchResults([]);

      try {
        const params = new URLSearchParams({
          q: query,
          format: "jsonv2",
          limit: "5",
          addressdetails: "1",
        });

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          {
            headers: { "Accept-Language": "en" },
          }
        );

        if (!response.ok) {
          throw new Error("Search service unavailable");
        }

        const data: SearchResult[] = await response.json();

        if (!cancelled) {
          setSearchResults(data);

          if (data.length === 0) {
            setSearchError("No matching places found.");
          }
        }
      } catch {
        if (!cancelled) {
          setSearchError("Unable to search right now. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  function chooseSearchResult(result: SearchResult) {
    setSelectedLocation(result);
    setSearchQuery(result.display_name);
    setSearchResults([]);
    setSearchError("");
    setLocationFallback(false);
    setLocation(`Selected location: ${result.display_name}`);
  }

  useEffect(() => {
    let cancelled = false;

    async function getRoute() {
      setRouteLoading(true);
      setRoute([]);
      setDistance(0);
      setDuration(0);
      setRouteLegs([]);

      try {
        const coordinates = dayStops
          .map((stop) => `${stop.lng},${stop.lat}`)
          .join(";");

        const params = new URLSearchParams({
          mode: travelMode,
          coordinates,
        });

        const response = await fetch(`/api/route?${params.toString()}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to calculate route.");
        }

        if (data.code !== "Ok" || !data.routes?.length) {
          throw new Error("No route found.");
        }

        if (!cancelled) {
          const result = data.routes[0];

          setRoute(
            result.geometry.coordinates.map(
              ([lng, lat]: [number, number]) => [lat, lng]
            )
          );

          setDistance(result.distance / 1000);
          setDuration(result.duration / 60);

          setRouteLegs(
            (result.legs ?? []).map(
              (leg: { distance: number; duration: number }) => ({
                distance: leg.distance / 1000,
                duration: leg.duration / 60,
              })
            )
          );
        }
      } catch (error) {
        if (!cancelled) {
          setRoute([]);
          setRouteLegs([]);
          setLocation(
            error instanceof Error
              ? error.message
              : "Route unavailable. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setRouteLoading(false);
        }
      }
    }

      getRoute();

      return () => {
        cancelled = true;
      };
    }, [day, travelMode]);

  // Get current location and sort all hotels by distance
  function useMyLocation() {
    setLocationFallback(false);
    setLocationLoading(true);
    setNearbyHotels([]);

    if (!navigator.geolocation) {
      setLocationLoading(false);
      setLocation(
        "Your browser does not support location services. Please search for a city below."
      );
      setLocationFallback(true);
      return;
    }

    setLocation("Requesting your location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        const current = {
          lat: latitude,
          lng: longitude,
        };

        const sortedHotels = hotels
          .map((hotel) => ({
            ...hotel,
            distance: distanceKm(
              latitude,
              longitude,
              hotel.lat,
              hotel.lng
            ),
          }))
          .sort((a, b) => a.distance! - b.distance!);

        const nearestStop = stops.reduce((a, b) =>
          distanceKm(latitude, longitude, a.lat, a.lng) <
          distanceKm(latitude, longitude, b.lat, b.lng)
            ? a
            : b
        );

        setUserPosition(current);
        setNearbyHotels(sortedHotels);
        setSelectedLocation(null);
        setSelected(nearestStop);
        setDay(nearestStop.day);
        setLocation(
          `Location found! Showing ${sortedHotels.length} sample hotels from nearest to farthest.`
        );
        setLocationLoading(false);
      },
      (error) => {
        setUserPosition(null);
        setNearbyHotels([]);
        setLocationFallback(true);
        setLocationLoading(false);

        if (error.code === 1) {
          setLocation(
            "Location permission denied. You can search for your city or destination below."
          );
        } else if (error.code === 3) {
          setLocation(
            "Location request timed out. Please search for your city or destination below."
          );
        } else {
          setLocation(
            "Your location is unavailable. Please search for your city or destination below."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  return (
    <div className="map-layout">
      <section className="map-sidebar">
        <h2>Explore Goa</h2>
        <p>Your 3-day travel itinerary</p>

        {/* Destination search and location fallback */}
        <div style={{ margin: "15px 0" }}>
          <label
            htmlFor="destination-search"
            style={{
              display: "block",
              fontWeight: "bold",
              marginBottom: "8px",
            }}
          >
            {locationFallback ? "Search Your City or Destination" : "Search Destination"}
          </label>

          <input
            id="destination-search"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedLocation(null);
            }}
            placeholder="Enter a city or place..."
            autoComplete="off"
            style={{
              width: "100%",
              padding: "11px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "14px",
              boxSizing: "border-box",
            }}
          />

          <p style={{ fontSize: "12px", color: "#6b7280" }}>
            Enter at least 3 characters. Search starts after you stop typing.
          </p>

          {searchLoading && <p role="status">Searching places...</p>}

          {searchError && (
            <p role="status" style={{ color: "#b91c1c" }}>
              {searchError}
            </p>
          )}

          {searchResults.length > 0 && (
            <div
              style={{
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                marginTop: "8px",
                background: "white",
                overflow: "hidden",
              }}
            >
              {searchResults.map((result) => (
                <button
                  key={result.place_id}
                  type="button"
                  onClick={() => chooseSearchResult(result)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px",
                    textAlign: "left",
                    border: "none",
                    borderBottom: "1px solid #e5e7eb",
                    background: "white",
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  <strong>📍 {result.display_name}</strong>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Location status */}
        <button
          className="location-button"
          onClick={useMyLocation}
          disabled={locationLoading}
        >
          {locationLoading ? "Getting Location..." : "Use My Location"}
        </button>

        {location && (
          <p
            role="status"
            style={{
              marginTop: "10px",
              fontSize: "13px",
              color: locationFallback ? "#b45309" : "#166534",
            }}
          >
            {location}
          </p>
        )}

        {/* Hotels sorted by distance */}
        {nearbyHotels.length > 0 && (
          <div
            style={{
              margin: "15px 0",
              padding: "12px",
              background: "#f0fdf4",
              borderRadius: "8px",
            }}
          >
            <strong>Nearby Hotels</strong>
            <p style={{ fontSize: "12px", color: "#6b7280" }}>
              Sorted from nearest to farthest (sample data).
            </p>

            {nearbyHotels.map((hotel, index) => (
              <div
                key={hotel.name}
                style={{
                  padding: "10px 0",
                  borderBottom:
                    index === nearbyHotels.length - 1
                      ? "none"
                      : "1px solid #d1fae5",
                }}
              >
                <strong>
                  {index + 1}. {hotel.name}
                </strong>
                <p style={{ fontSize: "13px", margin: "4px 0" }}>
                  {hotel.distance!.toFixed(2)} km away
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="day-buttons">
          {[1, 2, 3].map((d) => (
            <button
              key={d}
              className={day === d ? "active" : ""}
              onClick={() => {
                setDay(d);
                setSelected(stops.find((s) => s.day === d)!);
              }}
            >
              Day {d}
            </button>
          ))}
        </div>

        {dayStops.map((stop) => (
          <button
            key={stop.id}
            className={`stop-card ${
              selected.id === stop.id ? "selected" : ""
            }`}
            onClick={() => setSelected(stop)}
          >
            <strong>{stop.id}. {stop.name}</strong>
            <span>{stop.type} · {stop.time}</span>
          </button>
        ))}

        {/* Route information */}
        <div
          style={{
            margin: "15px 0",
            padding: "12px",
            background: "#f0fdf4",
            borderRadius: "8px",
          }}
        >
          <strong>Route Information</strong>

          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <button
              type="button"
              aria-pressed={travelMode === "driving"}
              onClick={() => setTravelMode("driving")}
              style={{
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #16a34a",
                background: travelMode === "driving" ? "#166534" : "white",
                color: travelMode === "driving" ? "white" : "#166534",
                cursor: "pointer",
              }}
            >
              🚗 Driving
            </button>

            <button
              type="button"
              aria-pressed={travelMode === "walking"}
              onClick={() => setTravelMode("walking")}
              style={{
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #16a34a",
                background: travelMode === "walking" ? "#166534" : "white",
                color: travelMode === "walking" ? "white" : "#166534",
                cursor: "pointer",
              }}
            >
              🚶 Walking
            </button>
          </div>

          <p style={{ marginTop: "12px" }}>
            Mode: {travelMode === "driving" ? "Driving" : "Walking"}
          </p>

          {routeLoading ? (
            <p role="status">Calculating {travelMode} route...</p>
          ) : route.length > 0 ? (
            <>
              <div style={{ marginTop: "12px" }}>
                <strong>Journey details</strong>

                {routeLegs.map((leg, index) => (
                  <div
                    key={`${dayStops[index]?.id}-${dayStops[index + 1]?.id}`}
                    style={{
                      marginTop: "10px",
                      padding: "10px",
                      background: "white",
                      border: "1px solid #d1fae5",
                      borderRadius: "6px",
                    }}
                  >
                    <strong>
                      Leg {index + 1}: {dayStops[index]?.name} →{" "}
                      {dayStops[index + 1]?.name}
                    </strong>
                    <p style={{ margin: "5px 0 0", fontSize: "13px" }}>
                      Distance: {leg.distance.toFixed(2)} km
                    </p>
                    <p style={{ margin: "3px 0 0", fontSize: "13px" }}>
                      Estimated duration: {Math.round(leg.duration)} minutes
                    </p>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: "12px",
                  padding: "12px",
                  background: "#dcfce7",
                  borderRadius: "6px",
                }}
              >
                <strong>Full Day Total</strong>
                <p style={{ margin: "6px 0 0" }}>
                  Total distance: {distance.toFixed(2)} km
                </p>
                <p style={{ margin: "4px 0 0" }}>
                  Total estimated duration: {Math.round(duration)} minutes
                </p>
              </div>
            </>
          ) : (
            <p>Route information unavailable.</p>
          )}
        </div>
      </section>

      <section className="map-area">
        <MapContainer
          center={[15.544, 73.755]}
          zoom={11}
          scrollWheelZoom
          style={{ height: "550px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Itinerary markers with clustering */}
          <MarkerClusterGroup
            chunkedLoading
            showCoverageOnHover={false}
            spiderfyOnMaxZoom
          >
            {stops.map((stop) => (
              <Marker
                key={stop.id}
                position={[stop.lat, stop.lng]}
                icon={createIcon(stop)}
                eventHandlers={{
                  click: () => {
                    setSelected(stop);
                    setDay(stop.day);
                  },
                }}
              >
                <Popup>
                  <strong>{stop.name}</strong>
                  <br />
                  Day {stop.day} · {stop.time}
                  <br />
                  {stop.type}
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>

          {/* Hotel markers */}
          {hotels.map((hotel) => (
            <Marker
              key={hotel.name}
              position={[hotel.lat, hotel.lng]}
              icon={L.divIcon({
                className: "hotel-marker",
                html: '<div style="background:#111827;color:white;padding:5px 8px;border-radius:6px;font-weight:bold">H</div>',
                iconSize: [25, 25],
                iconAnchor: [12, 12],
              })}
            >
              <Popup>
                <strong>{hotel.name}</strong>
                <br />
                Hotel location (sample data)
              </Popup>
            </Marker>
          ))}

          {/* Selected search destination */}
          {selectedLocation && (
            <Marker
              position={[
                Number(selectedLocation.lat),
                Number(selectedLocation.lon),
              ]}
              icon={searchIcon}
            >
              <Popup>
                <strong>Selected Destination</strong>
                <br />
                {selectedLocation.display_name}
              </Popup>
            </Marker>
          )}

          {/* Current user location */}
          {userPosition && (
            <CircleMarker
              center={[userPosition.lat, userPosition.lng]}
              radius={10}
              pathOptions={{
                color: "#ffffff",
                weight: 3,
                fillColor: "#2563eb",
                fillOpacity: 1,
              }}
            >
              <Popup>
                <strong>Your Current Location</strong>
              </Popup>
            </CircleMarker>
          )}

          {/* Day route */}
          {route.length > 0 && (
            <Polyline
              positions={route}
              pathOptions={{
                color: colors[day - 1],
                weight: 5,
              }}
            />
          )}

          <FitAllStops />
          <MapUpdater selected={selected} />
          <SearchMapUpdater selectedLocation={selectedLocation} />
          <UserLocationUpdater userPosition={userPosition} />
        </MapContainer>
      </section>
    </div>
  );
}