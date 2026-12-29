import { Request, Response } from 'express';
import { BookingOptionsService } from './booking-options.service';
import { CheckPromoCodeDto, SaveBookingOptionsDto } from './dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class BookingOptionsController {
  constructor(private service: BookingOptionsService) {}

  findPublic = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Booking options retrieved successfully', data: await this.service.findPublic(), req });
  };

  checkPromoCode = async (req: Request, res: Response) => {
    const { code } = CheckPromoCodeDto.parse(req.body);
    SuccessResponseDto.send(res, { message: 'Promo code found', data: await this.service.checkPromoCode(code), req });
  };

  findForEditing = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Booking options retrieved successfully', data: await this.service.findForEditing(), req });
  };

  save = async (req: Request, res: Response) => {
    const data = await this.service.save(SaveBookingOptionsDto.parse(req.body), req.user!.userId);
    SuccessResponseDto.send(res, { message: 'Booking options saved', data, req });
  };
}
