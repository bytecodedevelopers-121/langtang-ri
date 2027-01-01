import { Request, Response } from 'express';
import { CouponService } from './coupon.service';
import { CheckCouponDto, CreateCouponDto, GetCouponsDto, UpdateCouponDto } from './dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class CouponController {
  constructor(private service: CouponService) {}

  check = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Promo code found', data: await this.service.check(CheckCouponDto.parse(req.body)), req });
  };

  findAll = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Coupons retrieved successfully', data: await this.service.findAll(GetCouponsDto.parse(req.query)), req });
  };

  findById = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Coupon retrieved successfully', data: await this.service.findById(req.params.id as string), req });
  };

  create = async (req: Request, res: Response) => {
    SuccessResponseDto.created(res, { message: 'Coupon created', data: await this.service.create(CreateCouponDto.parse(req.body), req.user!.userId), req });
  };

  update = async (req: Request, res: Response) => {
    const data = await this.service.update(req.params.id as string, UpdateCouponDto.parse(req.body), req.user!.userId);
    SuccessResponseDto.send(res, { message: 'Coupon saved', data, req });
  };

  remove = async (req: Request, res: Response) => {
    await this.service.remove(req.params.id as string);
    SuccessResponseDto.send(res, { message: 'Coupon deleted', req });
  };
}
