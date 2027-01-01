import { PageSeoRepository } from './page-seo.repository';
import type { SavePageSeoDtoType } from './page-seo.dto';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

/** Titles and descriptions for search engines, for the website's pages that have no editor of their own. */
export class PageSeoService {
  constructor(private repository: PageSeoRepository) {}

  findAll() {
    return this.repository.findAll();
  }

  async save(dto: SavePageSeoDtoType) {
    // With both emptied, the website goes back to its own texts.
    if (dto.metaTitle || dto.metaDescription) await this.repository.save(dto);
    else await this.repository.remove(dto.path);
    // Matches the tag in frontend/src/lib/seo/page-metadata.ts.
    void revalidateFrontendTags(['page-seo']);
    return this.findAll();
  }
}
