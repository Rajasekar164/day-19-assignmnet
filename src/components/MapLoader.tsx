
"use client";

import dynamic from "next/dynamic";

const ItineraryMap = dynamic(
  () => import("./ItineraryMap"),
  {
    ssr: false,
    loading: () => <p>Loading interactive map...</p>,
  }
);

export default function MapLoader() {
  return <ItineraryMap />;
}
