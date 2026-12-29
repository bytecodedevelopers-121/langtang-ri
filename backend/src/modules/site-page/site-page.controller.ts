import { Request, Response } from 'express';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';
import { ApiError } from '../../common/exceptions/api-error';
import { SaveDraftDto, VersionDto } from './dto';
import { SitePageService } from './site-page.service';

const keyOf = (req: Request) => req.params.key as string;

export class SitePageController {
  constructor(private service: SitePageService) {}

  findPublished = async (req: Request, res: Response) => {
    const content = await this.service.findPublished(keyOf(req));
    if (!content) throw new ApiError(404, 'This page has not been published yet');
    SuccessResponseDto.send(res, { message: 'Page retrieved successfully', data: content, req });
  };

  findPreview = async (req: Request, res: Response) => {
    const content = await this.service.findPreview(keyOf(req), req.get('x-preview-token'));
    res.setHeader('Cache-Control', 'private, no-store');
    SuccessResponseDto.send(res, { message: 'Draft retrieved successfully', data: content, req });
  };

  findForEditing = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Page retrieved successfully', data: await this.service.findForEditing(keyOf(req)), req });
  };

  findHistory = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'History retrieved successfully', data: await this.service.findHistory(keyOf(req)), req });
  };

  createPreview = async (req: Request, res: Response) => {
    SuccessResponseDto.send(res, { message: 'Preview ready', data: this.service.createPreview(keyOf(req)), req });
  };

  saveDraft = async (req: Request, res: Response) => {
    const page = await this.service.saveDraft(keyOf(req), SaveDraftDto.parse(req.body), req.user!.userId);
    SuccessResponseDto.send(res, { message: 'Draft saved', data: page, req });
  };

  publish = async (req: Request, res: Response) => {
    const page = await this.service.publish(keyOf(req), VersionDto.parse(req.body).version, req.user!.userId);
    SuccessResponseDto.send(res, { message: 'Page published', data: page, req });
  };

  discardDraft = async (req: Request, res: Response) => {
    const page = await this.service.discardDraft(keyOf(req), VersionDto.parse(req.body).version, req.user!.userId);
    SuccessResponseDto.send(res, { message: 'Changes discarded', data: page, req });
  };

  restore = async (req: Request, res: Response) => {
    const page = await this.service.restore(keyOf(req), req.params.revisionId as string, VersionDto.parse(req.body).version, req.user!.userId);
    SuccessResponseDto.send(res, { message: 'Earlier version copied into the draft', data: page, req });
  };
}
