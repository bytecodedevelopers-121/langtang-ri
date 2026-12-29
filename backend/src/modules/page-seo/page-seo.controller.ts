import { Request, Response } from 'express';
import { PageSeoService } from './page-seo.service';
import { SavePageSeoDto } from './page-seo.dto';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class PageSeoController {
  constructor(private service: PageSeoService) {}

  findAll = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Page SEO retrieved successfully', data: await this.service.findAll(), req });
  };

  save = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Page SEO saved', data: await this.service.save(SavePageSeoDto.parse(req.body)), req });
  };
}
