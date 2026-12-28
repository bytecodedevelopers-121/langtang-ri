import { Request, Response } from 'express';
import { PackageService } from './package.service';
import {
  CreatePackageDto,
  UpdatePackageDto,
  GetPackagesDto,
  GetPackagesAdminDto,
  PackageDetailsDto,
  PackageRouteDto,
  PackageDeparturesDto,
} from './dto';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class PackageController {
  constructor(private service: PackageService) {}

  create = async (req: Request, res: Response) => {
    const dto = CreatePackageDto.parse(req.body);
    const result = await this.service.create(dto);

    SuccessResponseDto.created(res, { message: 'Package created successfully', data: result, req });
  };

  findAllPublic = async (req: Request, res: Response) => {
    const dto = GetPackagesDto.parse(req.query);
    const result = await this.service.findAllPublic(dto);

    SuccessResponseDto.send(res, { message: 'Packages retrieved successfully', data: result, req });
  };

  findBySlugPublic = async (req: Request, res: Response) => {
    const result = await this.service.findBySlugPublic(req.params.slug as string);

    SuccessResponseDto.send(res, { message: 'Package retrieved successfully', data: result, req });
  };

  findUpcomingDepartures = async (req: Request, res: Response) => {
    const result = await this.service.findUpcomingDepartures();

    SuccessResponseDto.send(res, { message: 'Departures retrieved successfully', data: result, req });
  };

  updateDetails = async (req: Request, res: Response) => {
    const dto = PackageDetailsDto.parse(req.body);
    const result = await this.service.updateDetails(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Package details updated successfully', data: result, req });
  };

  updateRoute = async (req: Request, res: Response) => {
    const dto = PackageRouteDto.parse(req.body);
    const result = await this.service.updateRoute(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Package route updated successfully', data: result, req });
  };

  replaceDepartures = async (req: Request, res: Response) => {
    const dto = PackageDeparturesDto.parse(req.body);
    const result = await this.service.replaceDepartures(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Package departures updated successfully', data: result, req });
  };

  findAllAdmin = async (req: Request, res: Response) => {
    const dto = GetPackagesAdminDto.parse(req.query);
    const result = await this.service.findAllAdmin(dto);

    SuccessResponseDto.send(res, { message: 'Packages retrieved successfully', data: result, req });
  };

  findById = async (req: Request, res: Response) => {
    const result = await this.service.findById(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Package retrieved successfully', data: result, req });
  };

  update = async (req: Request, res: Response) => {
    const dto = UpdatePackageDto.parse(req.body);
    const result = await this.service.update(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Package updated successfully', data: result, req });
  };

  reorder = async (req: Request, res: Response) => {
    await this.service.reorder(ReorderDto.parse(req.body).ids);

    SuccessResponseDto.send(res, { message: 'Packages reordered successfully', req });
  };

  remove = async (req: Request, res: Response) => {
    await this.service.remove(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Package deleted successfully', req });
  };
}
