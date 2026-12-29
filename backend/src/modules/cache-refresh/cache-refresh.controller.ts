import { Request, Response } from 'express';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';
import { CacheRefreshService, WHOLE_SITE } from './cache-refresh.service';

export class CacheRefreshController {
  constructor(private service: CacheRefreshService) {}

  status = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Status retrieved successfully', data: await this.service.status(), req });
  };

  refreshAll = async (req: Request, res: Response) => {
    await this.service.request([], [WHOLE_SITE]);
    SuccessResponseDto.send(res, { message: 'The website is being refreshed', data: await this.service.status(), req });
  };
}
