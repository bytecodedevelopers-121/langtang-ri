import { z } from 'zod';
import { CreateActivityDto } from './create-activity.dto';

export const UpdateActivityDto = CreateActivityDto.partial();

export type UpdateActivityDtoType = z.infer<typeof UpdateActivityDto>;
