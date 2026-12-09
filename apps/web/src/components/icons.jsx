import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  Award01Icon,
  BankIcon,
  BookOpen01Icon,
  Cancel01Icon,
  CircleIcon,
  Delete02Icon,
  Download01Icon,
  Key01Icon,
  Link02Icon,
  Logout01Icon,
  MinusSignIcon,
  PencilEdit02Icon,
  PlayIcon,
  PlusSignIcon,
  RotateLeft01Icon,
  Search01Icon,
  SecurityBlockIcon,
  SecurityCheckIcon,
  SidebarLeftIcon,
  SquareLock02Icon,
  Tick02Icon,
  Upload01Icon,
  Video01Icon,
  ViewIcon,
  UserIcon,
  Home03Icon,
  CheckmarkBadge02Icon,
  Clock01Icon,
  MoreHorizontalIcon,
  Image01Icon,
  NewTwitterIcon,
  Linkedin01Icon,
  YoutubeIcon,
  EarthIcon,
  BubbleChatIcon,
  Flag02Icon,
  UserGroupIcon,
  HeadphonesIcon,
  ViewOffIcon,
  PrinterIcon,
} from "@hugeicons/core-free-icons";

const icon = (svg) => {
  const Icon = (props) => <HugeiconsIcon icon={svg} strokeWidth={1.5} {...props} />;
  return Icon;
};

export const ArrowLeft = icon(ArrowLeft02Icon);
export const ArrowRight = icon(ArrowRight02Icon);
export const Award = icon(Award01Icon);
export const BookOpen = icon(BookOpen01Icon);
export const Check = icon(Tick02Icon);
export const ChevronDown = icon(ArrowDown01Icon);
export const ChevronLeft = icon(ArrowLeft01Icon);
export const ChevronRight = icon(ArrowRight01Icon);
export const ChevronUp = icon(ArrowUp01Icon);
export const ArrowUpRight = icon(ArrowUpRight01Icon);
export const Circle = icon(CircleIcon);
export const Download = icon(Download01Icon);
export const Earth = icon(EarthIcon);
export const Eye = icon(ViewIcon);
export const EyeOff = icon(ViewOffIcon);
export const Flag = icon(Flag02Icon);
export const Headphones = icon(HeadphonesIcon);
export const MessageCircle = icon(BubbleChatIcon);
export const Users = icon(UserGroupIcon);
export const KeyRound = icon(Key01Icon);
export const Landmark = icon(BankIcon);
export const Link2 = icon(Link02Icon);
// Hand-drawn 24px line icons, same stroke weight as the Hugeicons set.
const custom = (paths) => {
  const Icon = ({ size = 24, strokeWidth = 1.5, ...props }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths}
    </svg>
  );
  return Icon;
};
// Plain circular arc; spin it with `animate-spin`.
export const Loader2 = custom(<path d="M21 12a9 9 0 1 1-6.219-8.56" />);
// Plain house outline: one closed shape, no door.
export const HomeNav = custom(
  <path d="M4 10.2a2 2 0 0 1 .76-1.57l6-4.72a2 2 0 0 1 2.48 0l6 4.72A2 2 0 0 1 20 10.2V18.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />,
);
// Books on a shelf, the last one leaning.
export const CoursesNav = custom(
  <>
    <rect x="3.5" y="5" width="4" height="14" rx="1" />
    <rect x="8.5" y="3.5" width="4" height="15.5" rx="1" />
    <path d="M8.5 7.5h4" />
    <rect x="14.6" y="5.4" width="4" height="14" rx="1" transform="rotate(-14 16.6 12.4)" />
    <path d="M2.5 20.5h19" />
  </>,
);
export const Lock = icon(SquareLock02Icon);
export const LogOut = icon(Logout01Icon);
export const Minus = icon(MinusSignIcon);
export const PanelLeft = icon(SidebarLeftIcon);
export const PenSquare = icon(PencilEdit02Icon);
export const Play = icon(PlayIcon);
export const Plus = icon(PlusSignIcon);
export const Printer = icon(PrinterIcon);
export const RotateCcw = icon(RotateLeft01Icon);
export const Search = icon(Search01Icon);
export const ShieldCheck = icon(SecurityCheckIcon);
export const ShieldX = icon(SecurityBlockIcon);
export const Trash2 = icon(Delete02Icon);
export const Upload = icon(Upload01Icon);
export const Video = icon(Video01Icon);
export const X = icon(Cancel01Icon);
export const User = icon(UserIcon);
export const Home = icon(Home03Icon);
export const Verified = icon(CheckmarkBadge02Icon);
export const Clock = icon(Clock01Icon);
export const MoreHorizontal = icon(MoreHorizontalIcon);
export const ImageIcon = icon(Image01Icon);
export const XTwitter = icon(NewTwitterIcon);
export const LinkedIn = icon(Linkedin01Icon);
export const YouTube = icon(YoutubeIcon);
