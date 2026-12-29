import { z } from 'zod';
import { PackageBasicsDto } from './create-package.dto';

export const UpdatePackageDto = PackageBasicsDto.partial();

export type UpdatePackageDtoType = z.infer<typeof UpdatePackageDto>;
