import { AuthRepository } from '../modules/auth/auth.repository';
import { AuthService } from '../modules/auth/auth.service';
import { AuthController } from '../modules/auth/auth.controller';
import { RoleRepository } from '../modules/role/role.repository';
import { RoleService } from '../modules/role/role.service';
import { RoleController } from '../modules/role/role.controller';
import { UserRepository } from '../modules/user/user.repository';
import { UserService } from '../modules/user/user.service';
import { UserController } from '../modules/user/user.controller';
import { FilesService } from '../modules/files/files.service';
import { FilesController } from '../modules/files/files.controller';
import { MediaRepository } from '../modules/media/media.repository';
import { MediaService } from '../modules/media/media.service';
import { MediaController } from '../modules/media/media.controller';
import { AttachmentRepository } from '../modules/attachment/attachment.repository';
import { AttachmentService } from '../modules/attachment/attachment.service';
import { AttachmentController } from '../modules/attachment/attachment.controller';
import { ContactMessageRepository } from '../modules/contact-message/contact-message.repository';
import { ContactMessageService } from '../modules/contact-message/contact-message.service';
import { ContactMessageController } from '../modules/contact-message/contact-message.controller';
import { PageRepository } from '../modules/page/page.repository';
import { PageService } from '../modules/page/page.service';
import { PageController } from '../modules/page/page.controller';
import { CategoryTypeRepository } from '../modules/category-type/category-type.repository';
import { CategoryTypeService } from '../modules/category-type/category-type.service';
import { CategoryTypeController } from '../modules/category-type/category-type.controller';
import { CategoryRepository } from '../modules/category/category.repository';
import { CategoryService } from '../modules/category/category.service';
import { CategoryController } from '../modules/category/category.controller';
import { TagRepository } from '../modules/tag/tag.repository';
import { TagService } from '../modules/tag/tag.service';
import { TagController } from '../modules/tag/tag.controller';
import { BlogAuthorRepository } from '../modules/blog-author/blog-author.repository';
import { BlogAuthorService } from '../modules/blog-author/blog-author.service';
import { BlogAuthorController } from '../modules/blog-author/blog-author.controller';
import { BlogRepository } from '../modules/blog/blog.repository';
import { BlogService } from '../modules/blog/blog.service';
import { BlogController } from '../modules/blog/blog.controller';
import { MenuTypeRepository } from '../modules/menu-type/menu-type.repository';
import { MenuTypeService } from '../modules/menu-type/menu-type.service';
import { MenuTypeController } from '../modules/menu-type/menu-type.controller';
import { MenuItemRepository } from '../modules/menu-item/menu-item.repository';
import { MenuItemService } from '../modules/menu-item/menu-item.service';
import { MenuItemController } from '../modules/menu-item/menu-item.controller';
import { GlobalCategoryRepository } from '../modules/global-category/global-category.repository';
import { GlobalCategoryService } from '../modules/global-category/global-category.service';
import { GlobalCategoryController } from '../modules/global-category/global-category.controller';
import { GlobalSettingRepository } from '../modules/global-setting/global-setting.repository';
import { GlobalSettingService } from '../modules/global-setting/global-setting.service';
import { GlobalSettingController } from '../modules/global-setting/global-setting.controller';
import { RedirectManagerRepository } from '../modules/redirect-manager/redirect-manager.repository';
import { RedirectManagerService } from '../modules/redirect-manager/redirect-manager.service';
import { RedirectManagerController } from '../modules/redirect-manager/redirect-manager.controller';
import { CompanyDocumentRepository } from '../modules/company-document/company-document.repository';
import { CompanyDocumentService } from '../modules/company-document/company-document.service';
import { CompanyDocumentController } from '../modules/company-document/company-document.controller';
import { TeamMemberRepository } from '../modules/team-member/team-member.repository';
import { TeamMemberService } from '../modules/team-member/team-member.service';
import { TeamMemberController } from '../modules/team-member/team-member.controller';
import { TrekAlbumRepository } from '../modules/trek-album/trek-album.repository';
import { TrekAlbumService } from '../modules/trek-album/trek-album.service';
import { TrekAlbumController } from '../modules/trek-album/trek-album.controller';
import { TestimonialRepository } from '../modules/testimonial/testimonial.repository';
import { TestimonialService } from '../modules/testimonial/testimonial.service';
import { TestimonialController } from '../modules/testimonial/testimonial.controller';
import { DestinationRepository } from '../modules/destination/destination.repository';
import { DestinationService } from '../modules/destination/destination.service';
import { DestinationController } from '../modules/destination/destination.controller';
import { ActivityRepository } from '../modules/activity/activity.repository';
import { ActivityService } from '../modules/activity/activity.service';
import { ActivityController } from '../modules/activity/activity.controller';
import { PackageRepository } from '../modules/package/package.repository';
import { PackageService } from '../modules/package/package.service';
import { PackageController } from '../modules/package/package.controller';
import { PageSeoRepository } from '../modules/page-seo/page-seo.repository';
import { PageSeoService } from '../modules/page-seo/page-seo.service';
import { PageSeoController } from '../modules/page-seo/page-seo.controller';
import { BookingOptionsRepository } from '../modules/booking-options/booking-options.repository';
import { BookingOptionsService } from '../modules/booking-options/booking-options.service';
import { BookingOptionsController } from '../modules/booking-options/booking-options.controller';
import { CouponRepository } from '../modules/coupon/coupon.repository';
import { CouponService } from '../modules/coupon/coupon.service';
import { CouponController } from '../modules/coupon/coupon.controller';
import { BookingRepository } from '../modules/booking/booking.repository';
import { BookingService } from '../modules/booking/booking.service';
import { BookingController } from '../modules/booking/booking.controller';
import { AnalyticsService } from '../modules/analytics/analytics.service';
import { AnalyticsController } from '../modules/analytics/analytics.controller';
import prisma from './prisma';
import { CacheRefreshController, CacheRefreshRepository, CacheRefreshService } from '../modules/cache-refresh';
import { SitePageController, SitePageRepository, SitePageService } from '../modules/site-page';
import { setFrontendRefresh } from '../lib/revalidate-frontend';
import env from './env';

// ─── Auth ─────────────────────────────────────────────────────────────────────
const authRepository = new AuthRepository(prisma);
const authService = new AuthService(authRepository);
export const authController = new AuthController(authService);

// ─── Role ─────────────────────────────────────────────────────────────────────
const roleRepository = new RoleRepository(prisma);
const roleService = new RoleService(roleRepository);
export const roleController = new RoleController(roleService);

// ─── User ─────────────────────────────────────────────────────────────────────
const userRepository = new UserRepository(prisma);
const userService = new UserService(userRepository, roleRepository);
export const userController = new UserController(userService);

// ─── Files ────────────────────────────────────────────────────────────────────
// Also used by the Media module to save uploads.
const filesService = new FilesService();
export const filesController = new FilesController(filesService);

// ─── Media ────────────────────────────────────────────────────────────────────
const mediaRepository = new MediaRepository(prisma);
const mediaService = new MediaService(mediaRepository, filesService);
export const mediaController = new MediaController(mediaService);

// ─── Attachment ───────────────────────────────────────────────────────────────
// Links a Media row to any owner entity (blog, category, ...) via
// ownerType/ownerId/role — reuses mediaRepository to validate mediaId on attach.
const attachmentRepository = new AttachmentRepository(prisma);
const attachmentService = new AttachmentService(attachmentRepository, mediaRepository);
export const attachmentController = new AttachmentController(attachmentService);

// ─── Page ─────────────────────────────────────────────────────────────────────
const pageRepository = new PageRepository(prisma);
const pageService = new PageService(pageRepository);
export const pageController = new PageController(pageService);

// ─── Analytics ────────────────────────────────────────────────────────────────
const analyticsService = new AnalyticsService();
export const analyticsController = new AnalyticsController(analyticsService);

// ─── Category Type ────────────────────────────────────────────────────────────
const categoryTypeRepository = new CategoryTypeRepository(prisma);
const categoryTypeService = new CategoryTypeService(categoryTypeRepository);
export const categoryTypeController = new CategoryTypeController(categoryTypeService);

// ─── Category ─────────────────────────────────────────────────────────────────
const categoryRepository = new CategoryRepository(prisma);
const categoryService = new CategoryService(categoryRepository, categoryTypeRepository);
export const categoryController = new CategoryController(categoryService);

// ─── Tag ──────────────────────────────────────────────────────────────────────
const tagRepository = new TagRepository(prisma);
const tagService = new TagService(tagRepository);
export const tagController = new TagController(tagService);

// ─── Blog Author ──────────────────────────────────────────────────────────────
const blogAuthorRepository = new BlogAuthorRepository(prisma);
const blogAuthorService = new BlogAuthorService(blogAuthorRepository);
export const blogAuthorController = new BlogAuthorController(blogAuthorService);

// ─── Blog ─────────────────────────────────────────────────────────────────────
const blogRepository = new BlogRepository(prisma);
const blogService = new BlogService(blogRepository);
export const blogController = new BlogController(blogService);

// ─── Menu Type ────────────────────────────────────────────────────────────────
const menuTypeRepository = new MenuTypeRepository(prisma);
const menuTypeService = new MenuTypeService(menuTypeRepository);
export const menuTypeController = new MenuTypeController(menuTypeService);

// ─── Menu Item ────────────────────────────────────────────────────────────────
const menuItemRepository = new MenuItemRepository(prisma);
const menuItemService = new MenuItemService(menuItemRepository, menuTypeRepository);
export const menuItemController = new MenuItemController(menuItemService);

// ─── Global Category ──────────────────────────────────────────────────────────
const globalCategoryRepository = new GlobalCategoryRepository(prisma);
const globalCategoryService = new GlobalCategoryService(globalCategoryRepository);
export const globalCategoryController = new GlobalCategoryController(globalCategoryService);

// ─── Global Setting ───────────────────────────────────────────────────────────
const globalSettingRepository = new GlobalSettingRepository(prisma);
const globalSettingService = new GlobalSettingService(globalSettingRepository);
export const globalSettingController = new GlobalSettingController(globalSettingService);

// ─── Redirect Manager ─────────────────────────────────────────────────────────
const redirectManagerRepository = new RedirectManagerRepository(prisma);
const redirectManagerService = new RedirectManagerService(redirectManagerRepository);
export const redirectManagerController = new RedirectManagerController(redirectManagerService);

// ─── Contact Message ──────────────────────────────────────────────────────────
const contactMessageRepository = new ContactMessageRepository(prisma);
const contactMessageService = new ContactMessageService(contactMessageRepository);
export const contactMessageController = new ContactMessageController(contactMessageService);

// ─── Company Document ─────────────────────────────────────────────────────────
const companyDocumentRepository = new CompanyDocumentRepository(prisma);
const companyDocumentService = new CompanyDocumentService(companyDocumentRepository);
export const companyDocumentController = new CompanyDocumentController(companyDocumentService);

// ─── Team Member ──────────────────────────────────────────────────────────────
const teamMemberRepository = new TeamMemberRepository(prisma);
const teamMemberService = new TeamMemberService(teamMemberRepository);
export const teamMemberController = new TeamMemberController(teamMemberService);

// ─── Testimonial ──────────────────────────────────────────────────────────────
const testimonialRepository = new TestimonialRepository(prisma);
const testimonialService = new TestimonialService(testimonialRepository);
export const testimonialController = new TestimonialController(testimonialService);

// ─── Destination ──────────────────────────────────────────────────────────────
const destinationRepository = new DestinationRepository(prisma);
const destinationService = new DestinationService(destinationRepository);
export const destinationController = new DestinationController(destinationService);

// ─── Activity ──────────────────────────────────────────────────────────────
const activityRepository = new ActivityRepository(prisma);
const activityService = new ActivityService(activityRepository);
export const activityController = new ActivityController(activityService);

// ─── Package ──────────────────────────────────────────────────────────────
const packageRepository = new PackageRepository(prisma);
const packageService = new PackageService(packageRepository);
export const packageController = new PackageController(packageService);

// ─── Booking ──────────────────────────────────────────────────────────────
export const pageSeoController = new PageSeoController(new PageSeoService(new PageSeoRepository(prisma)));

const couponService = new CouponService(new CouponRepository(prisma));
export const couponController = new CouponController(couponService);
const bookingOptionsService = new BookingOptionsService(new BookingOptionsRepository(prisma), couponService);
export const bookingOptionsController = new BookingOptionsController(bookingOptionsService);
const bookingRepository = new BookingRepository(prisma);
const bookingService = new BookingService(bookingRepository, packageService, bookingOptionsService, couponService);
export const bookingController = new BookingController(bookingService);

// ─── Trek album ──────────────────────────────────────────────────────────────
const trekAlbumRepository = new TrekAlbumRepository(prisma);
const trekAlbumService = new TrekAlbumService(trekAlbumRepository, filesService);
export const trekAlbumController = new TrekAlbumController(trekAlbumService);

// ─── Website cache ───────────────────────────────────────────────────────────
export const cacheRefreshService = new CacheRefreshService(new CacheRefreshRepository(prisma), { url: env.PUBLIC_SITE_URL, secret: env.REVALIDATION_SECRET });
export const cacheRefreshController = new CacheRefreshController(cacheRefreshService);
setFrontendRefresh(cacheRefreshService.request);

// ─── Site page ────────────────────────────────────────────────────────────────
const sitePageRepository = new SitePageRepository(prisma);
const sitePageService = new SitePageService(sitePageRepository, cacheRefreshService);
export const sitePageController = new SitePageController(sitePageService);

// ─── Add new modules above this line ─────────────────────────────────────────
