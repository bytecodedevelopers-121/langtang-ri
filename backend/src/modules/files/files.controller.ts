import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import { FilesService } from './files.service';
import { ApiError } from '../../common/exceptions/api-error';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';

export class FilesController {
  constructor(private service: FilesService) {}

  // The path is built here, never taken from the request, so an upload can't overwrite another file.
  uploadAvatar = async (req: Request, res: Response): Promise<void> => {
    if (!req.file) throw new ApiError(400, 'No file uploaded');

    const storagePath = `users/avatars/${req.user!.userId}-${randomUUID()}.jpg`;
    const { path } = await this.service.savePublicImage(req.file.buffer, storagePath, 'avatar');

    SuccessResponseDto.send(res, { message: 'File uploaded', data: { path }, req });
  };
}
