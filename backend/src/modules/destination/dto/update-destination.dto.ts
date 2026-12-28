import { z } from 'zod';
import { CreateDestinationDto } from './create-destination.dto';

export const UpdateDestinationDto = CreateDestinationDto.partial();

export type UpdateDestinationDtoType = z.infer<typeof UpdateDestinationDto>;
