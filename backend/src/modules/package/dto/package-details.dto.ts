import { z } from 'zod';
import { requiredRichText, richText } from '../../../common/dto/rich-text';
import { GROUP_LIMIT } from '../../booking-options/dto';

const text = (max: number) => z.string().trim().max(max);
const requiredText = (max: number) => text(max).min(1);
const list = (max: number) => z.array(requiredText(300)).max(max);
/** Points that can have bold words and links. Those without any are saved as plain text. */
const richList = (max: number) => z.array(requiredRichText(300)).max(max);
const imageUrl = z.url({ protocol: /^https?$/ }).max(2000);
const altitude = z.number().int().min(0).max(9000);

/** Empty text and empty lists are fine: the website leaves those parts out. */
export const PackageDetailsDto = z.object({
  headline: text(200),
  overview: richText(5000),
  highlights: richList(30),
  maxAltitude: altitude.nullable(),
  grade: text(50),
  startsAndEnds: text(100),
  groupSize: text(50),
  itineraryIntro: richText(3000),
  itinerary: z
    .array(
      z.object({
        title: requiredText(200),
        description: richText(3000),
        accommodation: text(100),
        meals: text(100),
        maxAltitude: altitude.nullable(),
      }),
    )
    .max(100),
  included: richList(50),
  excluded: richList(50),
  departuresIntro: richText(2000),
  information: z.array(z.object({ title: requiredText(60), text: richText(3000), points: richList(20) })).max(10),
});

export type PackageDetailsDtoType = z.infer<typeof PackageDetailsDto>;

/** The admin edits the details in several tabs. Each sends its own parts, and the others stay as they are. */
export const UpdatePackageDetailsDto = PackageDetailsDto.partial();

export type UpdatePackageDetailsDtoType = z.infer<typeof UpdatePackageDetailsDto>;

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
          description: richText(1000),
          amenities: list(10),
          highlights: richList(10),
          photos: z.array(z.object({ url: imageUrl, caption: text(100) })).max(10),
        }),
      }),
    )
    .max(40),
});

export type PackageRouteDtoType = z.infer<typeof PackageRouteDto>;

export const PackageDeparturesDto = z.object({
  /** The text above them, which is one of the details. Left alone when it isn't sent. */
  departuresIntro: PackageDetailsDto.shape.departuresIntro.optional(),
  departures: z
    .array(
      z.object({
        startDate: z.iso.date(),
        price: z.number().positive().max(1_000_000).multipleOf(0.01).nullable(),
        spotsLeft: z.number().int().min(0).max(999),
        /** What `spotsLeft` was before staff changed it, for a departure that was already saved. */
        savedSpotsLeft: z.number().int().min(0).max(999).optional(),
      }),
    )
    .max(300)
    .refine((items) => new Set(items.map(({ startDate }) => startDate)).size === items.length, 'Each start date can only be used once'),
});

export type PackageDeparturesDtoType = z.infer<typeof PackageDeparturesDto>;

const money = z.number().positive().max(1_000_000).multipleOf(0.01);
const people = z.number().int().min(1).max(GROUP_LIMIT);

/** The price per person for each size of group. The sizes must follow on from each other, so that no group is left without a price. */
export const PackageGroupPricesDto = z.object({
  groupPrices: z
    .array(z.object({ minPeople: people, maxPeople: people, price: money, offerPrice: money.nullable() }))
    .max(20)
    .superRefine((rows, context) => {
      const fail = (index: number, field: string, message: string) => context.addIssue({ code: 'custom', path: [index, field], message });
      rows.forEach(({ minPeople, maxPeople, price, offerPrice }, index) => {
        const previous = rows[index - 1];
        if (maxPeople < minPeople) fail(index, 'maxPeople', 'Must not be less than the smallest group');
        if (offerPrice !== null && offerPrice >= price) fail(index, 'offerPrice', 'The offer must be lower than the price');
        if (previous && minPeople !== previous.maxPeople + 1) fail(index, 'minPeople', `Must be ${previous.maxPeople + 1}, to follow on from the row above`);
      });
    }),
});

export type PackageGroupPricesDtoType = z.infer<typeof PackageGroupPricesDto>;
export type GroupPrice = PackageGroupPricesDtoType['groupPrices'][number];

export const PackageTripMapsDto = z.object({
  tripMaps: z.array(z.object({ title: requiredText(150), imageUrl, description: richText(500) })).max(10),
});

export type PackageTripMapsDtoType = z.infer<typeof PackageTripMapsDto>;
export type TripMap = PackageTripMapsDtoType['tripMaps'][number];

/** For a package that is still being written. */
export const EMPTY_PACKAGE_DETAILS: PackageDetailsDtoType = {
  headline: '',
  overview: '',
  highlights: [],
  maxAltitude: null,
  grade: '',
  startsAndEnds: '',
  groupSize: '',
  itineraryIntro: '',
  itinerary: [],
  included: [],
  excluded: [],
  departuresIntro: '',
  information: [],
};
