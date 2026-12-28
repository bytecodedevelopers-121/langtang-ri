import { Router } from "express";

import authRoutes from "../modules/auth/auth.route";
import roleRoutes from "../modules/role/role.routes";
import userRoutes from "../modules/user/user.routes";
import filesRoutes from "../modules/files/files.routes";
import mediaRoutes from "../modules/media/media.routes";
import attachmentRoutes from "../modules/attachment/attachment.routes";
import pageRoutes from "../modules/page/page.routes";
import analyticsRoutes from "../modules/analytics/analytics.routes";
import categoryTypeRoutes from "../modules/category-type/category-type.routes";
import categoryRoutes from "../modules/category/category.routes";
import tagRoutes from "../modules/tag/tag.routes";
import blogAuthorRoutes from "../modules/blog-author/blog-author.routes";
import blogRoutes from "../modules/blog/blog.routes";
import menuTypeRoutes from "../modules/menu-type/menu-type.routes";
import menuItemRoutes from "../modules/menu-item/menu-item.routes";
import globalCategoryRoutes from "../modules/global-category/global-category.routes";
import globalSettingRoutes from "../modules/global-setting/global-setting.routes";
import redirectManagerRoutes from "../modules/redirect-manager/redirect-manager.routes";
import contactMessageRoutes from "../modules/contact-message/contact-message.routes";
import companyDocumentRoutes from "../modules/company-document/company-document.routes";
import teamMemberRoutes from "../modules/team-member/team-member.routes";
import testimonialRoutes from "../modules/testimonial/testimonial.routes";
import destinationRoutes from "../modules/destination/destination.routes";
import activityRoutes from "../modules/activity/activity.routes";
import packageRoutes from "../modules/package/package.routes";
import bookingRoutes from "../modules/booking/booking.routes";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({ status: "OK", message: "Langtang Ri API" });
});

router.use("/auth", authRoutes);
router.use("/roles", roleRoutes);
router.use("/users", userRoutes);
router.use("/files", filesRoutes);
router.use("/media", mediaRoutes);
router.use("/attachments", attachmentRoutes);
router.use("/pages", pageRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/category-types", categoryTypeRoutes);
router.use("/categories", categoryRoutes);
router.use("/tags", tagRoutes);
router.use("/blog-authors", blogAuthorRoutes);
router.use("/blogs", blogRoutes);
router.use("/menu-types", menuTypeRoutes);
router.use("/menu-items", menuItemRoutes);
router.use("/global-categories", globalCategoryRoutes);
router.use("/global-settings", globalSettingRoutes);
router.use("/redirects", redirectManagerRoutes);
router.use("/contacts", contactMessageRoutes);
router.use("/company-documents", companyDocumentRoutes);
router.use("/team-members", teamMemberRoutes);
router.use("/testimonials", testimonialRoutes);
router.use("/destinations", destinationRoutes);
router.use("/activities", activityRoutes);
router.use("/packages", packageRoutes);
router.use("/bookings", bookingRoutes);

export default router;
