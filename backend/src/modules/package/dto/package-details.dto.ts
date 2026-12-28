import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max);
const requiredText = (max: number) => text(max).min(1);
const list = (max: number) => z.array(requiredText(300)).max(max);
const imageUrl = z.url({ protocol: /^https?$/ }).max(2000);
const altitude = z.number().int().min(0).max(9000);

/** Empty text and empty lists are fine: the website leaves those parts out. */
export const PackageDetailsDto = z.object({
  headline: text(200),
  overview: text(5000),
  highlights: list(30),
  maxAltitude: altitude.nullable(),
  grade: text(50),
  startsAndEnds: text(100),
  groupSize: text(50),
  itineraryIntro: text(3000),
  itinerary: z
    .array(
      z.object({
        title: requiredText(200),
        description: text(3000),
        accommodation: text(100),
        meals: text(100),
        maxAltitude: altitude.nullable(),
      }),
    )
    .max(100),
  included: list(50),
  excluded: list(50),
  departuresIntro: text(2000),
  mapImageUrl: imageUrl.nullable(),
  information: z.array(z.object({ title: requiredText(60), text: text(3000), points: list(20) })).max(10),
});

export type PackageDetailsDtoType = z.infer<typeof PackageDetailsDto>;

export const PackageRouteDto = z.object({
  /** Draws the line back from the last stop to the first. */
  returnsToStart: z.boolean(),
  stops: z
    .array(
      z.object({
        name: requiredText(100),
        altitude,
        day: z.number().int().min(1).max(365),
        /** Position on the map, in percent from the top left. */
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
        label: z.enum(['above', 'below', 'right']),
        stay: z.object({
          name: text(150),
          walk: text(100),
          description: text(1000),
          amenities: list(10),
          highlights: list(10),
          photos: z.array(z.object({ url: imageUrl, caption: text(100) })).max(10),
        }),
      }),
    )
    .max(40),
});

export type PackageRouteDtoType = z.infer<typeof PackageRouteDto>;

export const PackageDeparturesDto = z.object({
  departures: z
    .array(
      z.object({
        startDate: z.iso.date(),
        price: z.number().positive().max(1_000_000).multipleOf(0.01).nullable(),
        spotsLeft: z.number().int().min(0).max(999),
      }),
    )
    .max(300)
    .refine((items) => new Set(items.map(({ startDate }) => startDate)).size === items.length, 'Each start date can only be used once'),
});

export type PackageDeparturesDtoType = z.infer<typeof PackageDeparturesDto>;
