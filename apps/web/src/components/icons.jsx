import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  Award01Icon,
  BankIcon,
  BookOpen01Icon,
  CancelCircleIcon,
  Cancel01Icon,
  CircleIcon,
  Delete02Icon,
  Download01Icon,
  Globe02Icon,
  Key01Icon,
  Link02Icon,
  Loading03Icon,
  Logout01Icon,
  MinusSignIcon,
  PencilEdit02Icon,
  PlayIcon,
  PlusSignIcon,
  PrinterIcon,
  RotateLeft01Icon,
  Search01Icon,
  SecurityBlockIcon,
  SecurityCheckIcon,
  SidebarLeftIcon,
  SquareLock02Icon,
  Tick02Icon,
  TranslateIcon,
  Upload01Icon,
  Video01Icon,
  ViewIcon,
  UserIcon,
  Home03Icon,
  CheckmarkBadge02Icon,
  Sun03Icon,
  Moon02Icon,
  Diamond01Icon,
  Coins01Icon,
  HierarchyCircle01Icon,
  Leaf01Icon,
  FileSearchIcon,
  Clock01Icon,
  HandHeartIcon,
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
export const Circle = icon(CircleIcon);
export const Download = icon(Download01Icon);
export const Eye = icon(ViewIcon);
export const Globe = icon(Globe02Icon);
export const KeyRound = icon(Key01Icon);
export const Landmark = icon(BankIcon);
export const Languages = icon(TranslateIcon);
export const Link2 = icon(Link02Icon);
export const Loader2 = icon(Loading03Icon);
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
export const XCircle = icon(CancelCircleIcon);
export const User = icon(UserIcon);
export const Home = icon(Home03Icon);
export const Verified = icon(CheckmarkBadge02Icon);
export const Sun = icon(Sun03Icon);
export const Moon = icon(Moon02Icon);
export const Diamond = icon(Diamond01Icon);
export const Coins = icon(Coins01Icon);
export const Hierarchy = icon(HierarchyCircle01Icon);
export const Leaf = icon(Leaf01Icon);
export const FileSearch = icon(FileSearchIcon);
export const Clock = icon(Clock01Icon);
export const HandHeart = icon(HandHeartIcon);
