import { Request, Response } from 'express';
import { BookingService } from './booking.service';
import { CreateBookingDto, CreateInvoiceDto, GetBookingsDto, RecordPaymentDto, UpdateBookingDto } from './dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class BookingController {
  constructor(private service: BookingService) {}

  create = async (req: Request, res: Response) => {
    const dto = CreateBookingDto.parse(req.body);
    const result = await this.service.create(dto);

    SuccessResponseDto.created(res, { message: 'Booking saved successfully', data: result, req });
  };

  findAll = async (req: Request, res: Response) => {
    const dto = GetBookingsDto.parse(req.query);
    const result = await this.service.findAll(dto);

    SuccessResponseDto.send(res, { message: 'Bookings retrieved successfully', data: result, req });
  };

  findUpcomingDepartures = async (req: Request, res: Response) => {
    const result = await this.service.findUpcomingDepartures();

    SuccessResponseDto.send(res, { message: 'Upcoming departures retrieved successfully', data: result, req });
  };

  findById = async (req: Request, res: Response) => {
    const result = await this.service.findById(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Booking retrieved successfully', data: result, req });
  };

  update = async (req: Request, res: Response) => {
    const dto = UpdateBookingDto.parse(req.body);
    const result = await this.service.update(req.params.id as string, dto);

    SuccessResponseDto.send(res, { message: 'Booking updated successfully', data: result, req });
  };

  recordPayment = async (req: Request, res: Response) => {
    const dto = RecordPaymentDto.parse(req.body);
    const result = await this.service.recordPayment(req.params.id as string, dto, req.user!.userId);

    SuccessResponseDto.created(res, { message: 'Payment recorded successfully', data: result, req });
  };

  removePayment = async (req: Request, res: Response) => {
    const result = await this.service.removePayment(req.params.id as string, req.params.paymentId as string);

    SuccessResponseDto.send(res, { message: 'Payment removed successfully', data: result, req });
  };

  createInvoice = async (req: Request, res: Response) => {
    const dto = CreateInvoiceDto.parse(req.body);
    const result = await this.service.createInvoice(req.params.id as string, dto);

    SuccessResponseDto.created(res, { message: 'Invoice created successfully', data: result, req });
  };

  invoicePdf = async (req: Request, res: Response) => {
    const { filename, pdf } = await this.service.renderInvoice(req.params.id as string);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(pdf);
  };

  remove = async (req: Request, res: Response) => {
    await this.service.remove(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Booking deleted successfully', req });
  };
}
