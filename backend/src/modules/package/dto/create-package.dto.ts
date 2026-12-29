import { z } from 'zod';
import { TravelSeason } from '@prisma/client';
import { richText } from '../../../common/dto/rich-text';
import { MAP_REGIONS } from '../map-regions';

/** The pin on the home page's map. The limits are the edges of Nepal. */
const MapLocationDto = z.object({
  region: z.enum(MAP_REGIONS),
  latitude: z.number().min(26.3).max(30.5),
  longitude: z.number().min(80).max(88.3),
});

/** What a package has besides its details, route and dates. */
export const PackageBasicsDto = z.object({
  name: z.string().trim().min(1).max(150),
  imageUrl: z.url({ protocol: /^https?$/ }).max(2000).nullable().optional(),
  // US dollars, per person.
  price: z.number().positive().max(1_000_000).multipleOf(0.01),
  durationDays: z.number().int().min(1).max(365),
  destinationId: z.string().min(1),
  activityId: z.string().min(1),
  seasons: z
    .array(z.enum(TravelSeason))
    .min(1)
    .transform((seasons) => [...new Set(seasons)]),
  isFeatured: z.boolean().optional(),
  /** One value, so that it can't be half filled in. Null takes the package off the map. */
  mapLocation: MapLocationDto.nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const CreatePackageDto = PackageBasicsDto.extend({
  /** The first of its details, so that a new package can start with a description. */
  overview: richText(5000).optional(),
});

export type CreatePackageDtoType = z.infer<typeof CreatePackageDto>;

export const DuplicatePackageDto = PackageBasicsDto.pick({ name: true });

export type DuplicatePackageDtoType = z.infer<typeof DuplicatePackageDto>;
