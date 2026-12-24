import {
  BarChart3,
  Building2,
  Database,
  Film,
  IndianRupee,
  Languages,
  Layers,
  LayoutDashboard,
  MapPin,
  BadgeCheck,
  Receipt,
  Settings,
  Tags,
  TicketPercent,
  Users,
} from "lucide-react";

export const SITE_ADMIN_NAV_ITEMS = [
  {
    key: "dashboard",
    section: "PLATFORM",
    label: "Dashboard",
    route: "/site-admin/dashboard",
    icon: LayoutDashboard,
    description:
      "Platform-wide KPIs, revenue & booking trends, pending approvals, and quick shortcuts.",
  },
  {
    key: "users",
    section: "OPERATIONS",
    label: "User Management",
    route: "/site-admin/users",
    icon: Users,
    description:
      "Search, filter, inspect booking history, and activate or deactivate moviegoer accounts.",
  },
  {
    key: "theatres",
    section: "OPERATIONS",
    label: "Theatre Management",
    route: "/site-admin/theatres",
    icon: Building2,
    description:
      "Manage registered theatres, managers, screens, seating, booking stats, and approval history.",
  },
  {
    key: "approvals",
    section: "OPERATIONS",
    label: "Theatre Approvals",
    route: "/site-admin/approvals",
    icon: BadgeCheck,
    badgeKey: "pendingApprovals",
    description:
      "Review pending theatre onboarding applications, documents, and approve or reject with reasons.",
  },
  {
    key: "movies",
    section: "CATALOG & PROMOS",
    label: "Movie Management",
    route: "/site-admin/movies",
    icon: Film,
    description:
      "Add, edit, filter, and manage platform-wide movies, posters, trailers, cast, and formats.",
  },
  {
    key: "master-data",
    section: "CATALOG & PROMOS",
    label: "Master Data",
    route: "/site-admin/master-data",
    icon: Database,
    description: "Centralized catalogs for Cities, Languages, Genres, and Movie Formats.",
    children: [
      {
        key: "master-cities",
        label: "Cities",
        route: "/site-admin/master-data/cities",
        icon: MapPin,
        description: "Manage operational cities, states, countries, and status.",
      },
      {
        key: "master-languages",
        label: "Languages",
        route: "/site-admin/master-data/languages",
        icon: Languages,
        description: "Manage supported movie languages and ISO codes.",
      },
      {
        key: "master-genres",
        label: "Genres",
        route: "/site-admin/master-data/genres",
        icon: Tags,
        description: "Manage movie genres, descriptions, and active status.",
      },
      {
        key: "master-formats",
        label: "Movie Formats",
        route: "/site-admin/master-data/formats",
        icon: Layers,
        description: "Manage exhibition formats (2D, 3D, IMAX, 4DX, Dolby Cinema).",
      },
    ],
  },
  {
    key: "coupons",
    section: "CATALOG & PROMOS",
    label: "Coupon Management",
    route: "/site-admin/coupons",
    icon: TicketPercent,
    description:
      "Govern centralized platform discount coupons, usage limits, and expiry dates.",
  },
  {
    key: "bookings",
    section: "FINANCE & INSIGHTS",
    label: "Booking Management",
    route: "/site-admin/bookings",
    icon: Receipt,
    description:
      "Monitor platform-wide ticket bookings, seats, payment status, and commission breakdowns.",
  },
  {
    key: "revenue",
    section: "FINANCE & INSIGHTS",
    label: "Revenue & Commission",
    route: "/site-admin/revenue",
    icon: IndianRupee,
    description:
      "Track gross booking value, platform commission, theatre earnings, and payouts.",
  },
  {
    key: "reports",
    section: "FINANCE & INSIGHTS",
    label: "Reports & Analytics",
    route: "/site-admin/reports",
    icon: BarChart3,
    description:
      "View, export to CSV, and print platform-wide operational and financial reports.",
  },
  {
    key: "settings",
    section: "SYSTEM",
    label: "Settings",
    route: "/site-admin/settings",
    icon: Settings,
    description:
      "Manage Site Admin profile, password, notification preferences, and account settings.",
  },
];

export function getFlatSiteAdminNav() {
  const list = [];
  for (const item of SITE_ADMIN_NAV_ITEMS) {
    if (item.children?.length) {
      for (const child of item.children) {
        list.push({ label: child.label, route: child.route, parent: item.label });
      }
    } else {
      list.push({ label: item.label, route: item.route, parent: item.section });
    }
  }
  return list;
}
