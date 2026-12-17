import { NextRequest, NextResponse } from "next/server";


const ROUTING_SERVICES = {
  driving: "https://router.project-osrm.org/route/v1/driving/",
  walking: "https://routing.openstreetmap.de/routed-foot/route/v1/driving/",
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const mode = searchParams.get("mode");
    const coordinates = searchParams.get("coordinates");

    if (mode !== "driving" && mode !== "walking") {
      return NextResponse.json(
        { error: "Invalid travel mode." },
        { status: 400 }
      );
    }

    if (!coordinates) {
      return NextResponse.json(
        { error: "Coordinates are required." },
        { status: 400 }
      );
    }

    const coordinateList = coordinates.split(";");

    if (coordinateList.length < 2 || coordinateList.length > 10) {
      return NextResponse.json(
        { error: "Provide between 2 and 10 stops." },
        { status: 400 }
      );
    }

    const validCoordinates = coordinateList.every((coordinate) => {
      const parts = coordinate.split(",");

      if (parts.length !== 2) return false;

      const longitude = Number(parts[0]);
      const latitude = Number(parts[1]);

      return (
        Number.isFinite(longitude) &&
        Number.isFinite(latitude) &&
        longitude >= -180 &&
        longitude <= 180 &&
        latitude >= -90 &&
        latitude <= 90
      );
    });

    if (!validCoordinates) {
      return NextResponse.json(
        { error: "Invalid coordinates." },
        { status: 400 }
      );
    }

    const routingUrl = `${ROUTING_SERVICES[mode]}${coordinateList.join(";")}?overview=full&geometries=geojson`;

    const response = await fetch(routingUrl, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 300,
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Routing service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (data.code !== "Ok" || !data.routes?.length) {
      return NextResponse.json(
        { error: "No route could be found." },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate the route." },
      { status: 500 }
    );
  }
}