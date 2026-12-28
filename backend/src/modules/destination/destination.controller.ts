import { Request, Response } from 'express';
import { DestinationService } from './destination.service';
import {
  CreateDestinationDto,
  UpdateDestinationDto,
  GetDestinationsDto,
  GetDestinationsAdminDto,
} from './dto';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class DestinationController {
  constructor(private service: DestinationService) {}

  create = async (req: Request, res: Response) => {
    const dto = CreateDestinationDto.parse(req.body);
    const result = await this.service.create(dto);

    SuccessResponseDto.created(res, { message: 'Destination created successfully', data: result, req });
  };

  findAllPublic = async (req: Request, res: Response) => {
    const dto = GetDestinationsDto.parse(req.query);
    const result = await this.service.findAllPublic(dto);

    SuccessResponseDto.send(res, { message: 'Destinations retrieved successfully', data: result, req });
  };

  findAllAdmin = async (req: Request, res: Response) => {
    const dto = GetDestinationsAdminDto.parse(req.query);
    const result = await this.service.findAllAdmin(dto);

    SuccessResponseDto.send(res, { message: 'Destinations retrieved successfully', data: result, req });
  };

  findById = async (req: Request, res: Response) => {
    const result = await this.service.findById(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Destination retrieved successfully', data: result, req });
  };

  update = async (req: Request, res: Response) => {
    const dto = UpdateDestinationDto.parse(req.body);
    const result = await this.service.update(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Destination updated successfully', data: result, req });
  };

  reorder = async (req: Request, res: Response) => {
    await this.service.reorder(ReorderDto.parse(req.body).ids);

    SuccessResponseDto.send(res, { message: 'Destinations reordered successfully', req });
  };

  remove = async (req: Request, res: Response) => {
    await this.service.remove(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Destination deleted successfully', req });
  };
}
