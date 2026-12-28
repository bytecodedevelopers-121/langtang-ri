import { Request, Response } from 'express';
import { ActivityService } from './activity.service';
import {
  CreateActivityDto,
  UpdateActivityDto,
  GetActivitiesDto,
  GetActivitiesAdminDto,
} from './dto';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class ActivityController {
  constructor(private service: ActivityService) {}

  create = async (req: Request, res: Response) => {
    const dto = CreateActivityDto.parse(req.body);
    const result = await this.service.create(dto);

    SuccessResponseDto.created(res, { message: 'Activity created successfully', data: result, req });
  };

  findAllPublic = async (req: Request, res: Response) => {
    const dto = GetActivitiesDto.parse(req.query);
    const result = await this.service.findAllPublic(dto);

    SuccessResponseDto.send(res, { message: 'Activities retrieved successfully', data: result, req });
  };

  findAllAdmin = async (req: Request, res: Response) => {
    const dto = GetActivitiesAdminDto.parse(req.query);
    const result = await this.service.findAllAdmin(dto);

    SuccessResponseDto.send(res, { message: 'Activities retrieved successfully', data: result, req });
  };

  findById = async (req: Request, res: Response) => {
    const result = await this.service.findById(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Activity retrieved successfully', data: result, req });
  };

  update = async (req: Request, res: Response) => {
    const dto = UpdateActivityDto.parse(req.body);
    const result = await this.service.update(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Activity updated successfully', data: result, req });
  };

  reorder = async (req: Request, res: Response) => {
    await this.service.reorder(ReorderDto.parse(req.body).ids);

    SuccessResponseDto.send(res, { message: 'Activities reordered successfully', req });
  };

  remove = async (req: Request, res: Response) => {
    await this.service.remove(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Activity deleted successfully', req });
  };
}
