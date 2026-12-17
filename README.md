# Day 19 – Goa Travel Itinerary & Maps

An interactive Goa travel itinerary application built using Next.js, React, TypeScript, and Leaflet.

## Features Implemented

- Interactive map using Leaflet and OpenStreetMap.
- Three-day Goa travel itinerary.
- Nine predefined tourist destinations.
- Day-wise destination selection.
- Interactive map markers with destination details.
- Clickable destination cards.
- Driving route calculation using OSRM Routing API.
- Display of route distance and estimated travel duration.
- Use My Location feature using the browser Geolocation API.
- Find the nearest itinerary destination.
- Find the nearest sample hotel based on the user's current location.
- Display sample hotel markers on the map.

## Technologies Used

- Next.js 16
- React
- TypeScript
- React-Leaflet
- Leaflet
- OpenStreetMap
- OSRM Routing API
- Browser Geolocation API
- CSS

## Installation and Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000/itinerary
```

## Project Structure

```text
src/
├── app/
│   ├── itinerary/
│   │   └── page.tsx
│   ├── globals.css
│   └── layout.tsx
└── components/
    ├── MapLoader.tsx
    └── ItineraryMap.tsx
```

## Note

- The itinerary currently contains predefined Goa destinations.
- Hotel information is sample data.
- Driving routes are retrieved from the OSRM public routing service.