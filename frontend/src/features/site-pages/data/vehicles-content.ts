import type { PageContent } from "../types/page-content.types";

/**
 * Where staff start from, kept in two copies like home-content.ts. The live site has no such page until they publish it.
 * The vehicles' photos are stock photos from the design, so the API refuses to publish them.
 */
export const vehiclesContent: PageContent = {
  seo: {
    title: "Exclusive Vehicles",
    description: "Tourist buses, sedans, SUVs and Land Cruisers for sightseeing, transfers and the drive to the start of your trek with Langtang Ri.",
  },
  sections: [
    {
      type: "hero",
      visible: true,
      data: {
        heading: "Explore Our Exclusive Vehicle Fleet",
        intro: "Transport for sightseeing, transfers and the drive to the start of your trek.",
        image: "/images/vehicles/hero.webp",
      },
    },
    {
      type: "fleet",
      visible: true,
      data: {
        items: [
          {
            title: "Tourist Bus",
            description: "<p>A <strong>Tourist Bus</strong> is a specially designed vehicle for transporting travelers in comfort and safety. These buses are widely used for long-distance tours, city sightseeing, and intercity travel, offering a smooth and enjoyable journey for passengers.</p>",
            image: "/images/vehicles/tourist-bus-1.webp",
            image2: "/images/vehicles/tourist-bus-2.webp",
            image3: "/images/vehicles/tourist-bus-3.webp",
            image4: "/images/vehicles/tourist-bus-4.webp",
            featuresHeading: "Key Features of a Tourist Bus",
            features: "Spacious & Comfortable Seating: Designed for long trips with reclining seats and ample legroom.\nLarge Windows: Perfect for sightseeing and enjoying scenic landscapes.\nAir-Conditioned Interiors: Ensures a comfortable ride in all weather conditions.\nLuggage Storage: Dedicated space for carrying baggage securely.\nSafety Features: Equipped with seat belts, emergency exits, and first-aid kits for passenger safety.\nEntertainment & Amenities: Some buses include WiFi, charging ports, and onboard entertainment for added convenience.",
            closing: "Tourist buses are ideal for group travel, whether for local tours, intercity trips, or even cross-country journeys. With well maintained vehicles and experienced drivers, these buses provide a hassle-free and memorable travel experience.",
          },
          {
            title: "Sedan – Stylish & Comfortable Travel",
            description: "<p>A <strong>Sedan</strong> is a sleek and elegant four-door passenger car designed for comfort, efficiency, and smooth performance. Known for its balanced combination of luxury and practicality, sedans are ideal for city travel, business trips, and long drives.</p>",
            image: "/images/vehicles/sedan-1.webp",
            image2: "/images/vehicles/sedan-2.webp",
            image3: "/images/vehicles/sedan-3.webp",
            image4: "/images/vehicles/sedan-4.webp",
            featuresHeading: "Key Features of a Sedan",
            features: "Spacious & Comfortable Seating: Designed for long trips with reclining seats and ample legroom.\nLarge Windows: Perfect for sightseeing and enjoying scenic landscapes.\nAir-Conditioned Interiors: Ensures a comfortable ride in all weather conditions.\nLuggage Storage: Dedicated space for carrying baggage securely.\nSafety Features: Equipped with seat belts and first-aid kits for passenger safety.\nEntertainment & Amenities: Some vehicles include WiFi and charging ports for added convenience.",
            closing: "",
          },
          {
            title: "SUV – Power, Comfort & Versatility",
            description: "<p>A <strong>Sport Utility Vehicle (SUV)</strong> is a robust and spacious vehicle designed for both urban roads and off-road adventures. With its high ground clearance, powerful engine, and spacious interior, an SUV is ideal for families, travelers, and adventure seekers.</p>",
            image: "/images/vehicles/suv-1.webp",
            image2: "/images/vehicles/suv-2.webp",
            image3: "/images/vehicles/suv-3.webp",
            image4: "/images/vehicles/suv-4.webp",
            featuresHeading: "Key Features of an SUV",
            features: "Spacious & Comfortable Seating: Designed for long trips with reclining seats and ample legroom.\nLarge Windows: Perfect for sightseeing and enjoying scenic landscapes.\nAir-Conditioned Interiors: Ensures a comfortable ride in all weather conditions.\nLuggage Storage: Dedicated space for carrying baggage securely.\nSafety Features: Equipped with seat belts and first-aid kits for passenger safety.\nEntertainment & Amenities: Some vehicles include WiFi and charging ports for added convenience.",
            closing: "",
          },
          {
            title: "Land Cruiser – Ultimate Power & Luxury",
            description: "<p>The <strong>Toyota Land Cruiser</strong> is a premium full-size SUV known for its rugged durability, off-road capability, and luxurious comfort. Designed to handle extreme terrains while providing a smooth and refined driving experience, the Land Cruiser is a top choice for adventure enthusiasts, business executives, and families alike.</p>",
            image: "/images/vehicles/land-cruiser-1.webp",
            image2: "/images/vehicles/land-cruiser-2.webp",
            image3: "/images/vehicles/land-cruiser-3.webp",
            image4: "/images/vehicles/land-cruiser-4.webp",
            featuresHeading: "Key Features of a Land Cruiser",
            features: "Spacious & Comfortable Seating: Designed for long trips with reclining seats and ample legroom.\nLarge Windows: Perfect for sightseeing and enjoying scenic landscapes.\nAir-Conditioned Interiors: Ensures a comfortable ride in all weather conditions.\nLuggage Storage: Dedicated space for carrying baggage securely.\nSafety Features: Equipped with seat belts and first-aid kits for passenger safety.\nEntertainment & Amenities: Some vehicles include WiFi and charging ports for added convenience.",
            closing: "",
          },
        ],
      },
    },
  ],
};
