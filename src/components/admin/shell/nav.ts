import {
  Award,
  ClipboardList,
  ReceiptText,
  Tv,
  Radio,
  MicVocal,
  Vote,
  GraduationCap,
  BookOpen,
  Inbox,
  Mail,
  Newspaper,
  Landmark,
  Handshake,
  Building2,
  ImageIcon,
  ImageUp,
  Users,
  UserRound,
  SlidersHorizontal,
  LayoutGrid,
  Clapperboard,
  FileText,
  ShieldCheck,
  FilePlus,
  CalendarDays,
  Ticket,
  PenLine,
  Globe,
  type LucideIcon,
} from "lucide-react";
import type { DeskBadges } from "@/lib/desk";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: Exclude<keyof DeskBadges, "reviewer">;
  ownerOnly?: boolean;
  reviewerOnly?: boolean;
};

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Today",
    items: [{ href: "/console", label: "Overview", icon: LayoutGrid }],
  },
  {
    label: "Programmes",
    items: [
      { href: "/console/shows", label: "Shows & seasons", icon: Tv },
      { href: "/console/auditions", label: "Auditions", icon: ClipboardList },
      { href: "/console/contestants", label: "Contestants", icon: MicVocal },
      { href: "/console/voting", label: "Voting & results", icon: Vote },
      { href: "/console/broadcasts", label: "YouTube & live", icon: Radio },
    ],
  },
  {
    label: "Learning",
    items: [
      { href: "/console/certificates", label: "Certificates", icon: Award },
      { href: "/console/classes", label: "Masterclasses", icon: GraduationCap },
      {
        href: "/console/enrolments",
        label: "Enrolments",
        icon: BookOpen,
      },
    ],
  },
  {
    label: "Inbox",
    items: [
      {
        href: "/console/leads",
        label: "Enquiries",
        icon: Inbox,
        badge: "inbox",
      },
      { href: "/console/newsletter", label: "Mailing list", icon: Mail },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        href: "/console/payments",
        label: "Payments",
        icon: ReceiptText,
        reviewerOnly: true,
        badge: "money",
      },
      {
        href: "/console/invoices",
        label: "Invoices",
        icon: FileText,
        badge: "invoices",
      },
      { href: "/console/clients", label: "Clients", icon: Building2 },
      { href: "/console/billing", label: "Billing", icon: Landmark },
    ],
  },

  {
    label: "Content",
    items: [
      {
        href: "/console/events",
        label: "Events & scheduling",
        icon: CalendarDays,
      },
      { href: "/console/insights", label: "News", icon: Newspaper },
      { href: "/console/media", label: "Media", icon: ImageIcon },
      { href: "/console/videos", label: "Videos", icon: Clapperboard },
    ],
  },
  {
    label: "Organisation",
    items: [
      { href: "/console/partners", label: "Partners", icon: Handshake },
      { href: "/console/team", label: "Team", icon: Users },
      {
        href: "/console/members",
        label: "Members",
        icon: UserRound,
        ownerOnly: true,
      },
      {
        href: "/console/audit",
        label: "Audit log",
        icon: ShieldCheck,
        ownerOnly: true,
      },
      { href: "/console/experts", label: "Experts", icon: UserRound },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/console/settings", label: "Settings", icon: SlidersHorizontal },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label })),
);

export function isActive(pathname: string, href: string) {
  return href === "/console"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function pageTitle(pathname: string) {
  const match = [...NAV_ITEMS]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => isActive(pathname, item.href));
  return match?.label ?? "Console";
}

export type Shortcut = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
  create?: boolean;
};

export const SHORTCUTS: Shortcut[] = [
  {
    id: "voting",
    title: "Voting & results",
    subtitle: "Manage voting rounds",
    href: "/console/voting",
    icon: Vote,
  },
  {
    id: "new-video",
    title: "Video",
    subtitle: "Add a performance",
    href: "/console/videos/new",
    icon: Clapperboard,
    create: true,
  },
  {
    id: "partners",
    title: "Partners",
    subtitle: "Manage partnerships",
    href: "/console/partners",
    icon: Handshake,
  },
  {
    id: "new-invoice",
    title: "Invoice",
    subtitle: "Bill a client",
    href: "/console/invoices/new",
    icon: FilePlus,
    create: true,
  },
  {
    id: "new-event",
    title: "Event",
    subtitle: "Tickets and RSVPs",
    href: "/console/events/new",
    icon: Ticket,
    create: true,
  },
  {
    id: "new-post",
    title: "Article",
    subtitle: "Write and publish",
    href: "/console/insights/new",
    icon: PenLine,
    create: true,
  },
  {
    id: "enquiries",
    title: "Enquiries",
    subtitle: "Reply to enquiries",
    href: "/console/leads",
    icon: Inbox,
  },
  {
    id: "mailing-list",
    title: "Mailing list",
    subtitle: "Newsletter opt-ins",
    href: "/console/newsletter",
    icon: Mail,
  },
  {
    id: "enrolments",
    title: "Enrolments",
    subtitle: "Review class payments",
    href: "/console/enrolments",
    icon: BookOpen,
  },
  {
    id: "media",
    title: "Media",
    subtitle: "Upload files",
    href: "/console/media",
    icon: ImageUp,
  },
  {
    id: "new-class",
    title: "Masterclass",
    subtitle: "Add a recording or live class",
    href: "/console/classes?edit=new",
    icon: GraduationCap,
    create: true,
  },
  {
    id: "contestants",
    title: "Contestants",
    subtitle: "Manage lineups",
    href: "/console/contestants",
    icon: MicVocal,
  },
  {
    id: "clients",
    title: "Clients",
    subtitle: "Billing contacts and invoices",
    href: "/console/clients",
    icon: Building2,
  },
  {
    id: "team",
    title: "Team",
    subtitle: "Roles",
    href: "/console/team",
    icon: Users,
  },
  {
    id: "experts",
    title: "Experts",
    subtitle: "Public team",
    href: "/console/experts",
    icon: UserRound,
  },
  {
    id: "settings",
    title: "Settings",
    subtitle: "Company",
    href: "/console/settings",
    icon: SlidersHorizontal,
  },
  {
    id: "billing",
    title: "Billing",
    subtitle: "How clients pay",
    href: "/console/billing",
    icon: Landmark,
  },
  {
    id: "site",
    title: "Website",
    subtitle: "Open the live site",
    href: "https://www.futureflipmultimedia.com",
    icon: Globe,
    external: true,
  },
];

export const DEFAULT_SHORTCUTS = [
  "new-class",
  "contestants",
  "enrolments",
  "new-post",
  "new-video",
  "new-event",
];

export const MAX_SHORTCUTS = 8;

function pick(ids: string[]) {
  return ids
    .map((id) => SHORTCUTS.find((s) => s.id === id))
    .filter((s): s is Shortcut => Boolean(s));
}

export function resolveShortcuts(ids: string[] | null | undefined) {
  const chosen = pick(ids ?? []).slice(0, MAX_SHORTCUTS);
  return chosen.length ? chosen : pick(DEFAULT_SHORTCUTS);
}
