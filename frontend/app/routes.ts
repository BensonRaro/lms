import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("courses", "routes/courses/catalog.tsx"),
  route("courses/:courseId", "routes/courses/detail.tsx"),
  route(
    "certificates/:certificateNumber",
    "routes/certificates/detail.tsx",
  ),
  // Nav destinations that are still being built; swap for real pages as they land.
  route("instructors", "routes/soon.tsx", { id: "routes/instructors" }),
  route("pricing", "routes/soon.tsx", { id: "routes/pricing" }),
  route("about", "routes/soon.tsx", { id: "routes/about" }),
  layout("routes/auth/layout.tsx", [
    route("login", "routes/auth/login.tsx"),
    route("signup", "routes/auth/signup.tsx"),
  ]),
  route("become-instructor", "routes/become-instructor.tsx"),
  route("dashboard", "routes/dashboard/index.tsx"),
  layout("routes/dashboard/layout.tsx", [
    layout("routes/dashboard/instructor-layout.tsx", [
      route("dashboard/instructor", "routes/dashboard/instructor.tsx"),
      route("dashboard/instructor/courses", "routes/dashboard/courses.tsx"),
      route(
        "dashboard/instructor/reviews",
        "routes/dashboard/instructor-reviews.tsx",
      ),
      route(
        "dashboard/instructor/profile",
        "routes/dashboard/instructor-profile.tsx",
      ),
      route(
        "dashboard/instructor/analytics",
        "routes/dashboard/instructor-analytics.tsx",
      ),
      route(
        "dashboard/instructor/courses/:courseId",
        "routes/dashboard/course-editor.tsx",
      ),
    ]),
    layout("routes/dashboard/admin-layout.tsx", [
      route("dashboard/admin", "routes/dashboard/admin.tsx"),
      route("dashboard/admin/people", "routes/dashboard/admin-people.tsx"),
      route(
        "dashboard/admin/audit-log",
        "routes/dashboard/admin-audit-log.tsx",
      ),
      route("dashboard/admin/courses", "routes/dashboard/admin-courses.tsx"),
      route(
        "dashboard/admin/courses/:courseId",
        "routes/dashboard/admin-course-review.tsx",
      ),
    ]),
  ]),
] satisfies RouteConfig;
