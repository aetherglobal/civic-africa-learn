import { cn } from "@/lib/utils";
import { Earth } from "@/components/icons";

// Flat, simplified country flags drawn on a 30×20 grid. Emblems are reduced to
// solid shapes so they read at 20px. Keys match COUNTRIES in lib/civic.

const star = (cx, cy, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.4 : r;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

const hStripes = (...colors) =>
  colors.map((c, i) => (
    <rect key={i} y={(20 / colors.length) * i} width="30" height={20 / colors.length} fill={c} />
  ));
const vStripes = (...colors) =>
  colors.map((c, i) => (
    <rect key={i} x={(30 / colors.length) * i} width={30 / colors.length} height="20" fill={c} />
  ));

const FLAGS = {
  Ghana: (
    <>
      {hStripes("#CE1126", "#FCD116", "#006B3F")}
      <polygon points={star(15, 10, 3.2)} fill="#000" />
    </>
  ),
  "Democratic Republic of the Congo": (
    <>
      <rect width="30" height="20" fill="#007FFF" />
      <polygon points="0,16 24,0 30,0 30,4 6,20 0,20" fill="#F7D618" />
      <polygon points="0,17.6 26.4,0 30,0 30,2.4 3.6,20 0,20" fill="#CE1021" />
      <polygon points={star(5.5, 5, 3.4)} fill="#F7D618" />
    </>
  ),
  Zambia: (
    <>
      <rect width="30" height="20" fill="#198A00" />
      <rect x="18" y="7" width="4" height="13" fill="#DE2010" />
      <rect x="22" y="7" width="4" height="13" fill="#000" />
      <rect x="26" y="7" width="4" height="13" fill="#EF7D00" />
      <ellipse cx="24" cy="3.6" rx="3.6" ry="1.4" fill="#EF7D00" />
    </>
  ),
  Zimbabwe: (
    <>
      {hStripes("#006400", "#FFD200", "#D40000", "#000", "#D40000", "#FFD200", "#006400")}
      <polygon points="0,0 12,10 0,20" fill="#000" />
      <polygon points="0,1.2 10.6,10 0,18.8" fill="#FFFFFF" />
      <polygon points={star(4.2, 10, 2.4)} fill="#D40000" />
    </>
  ),
  Nigeria: vStripes("#008751", "#FFFFFF", "#008751"),
  Kenya: (
    <>
      <rect width="30" height="20" fill="#FFFFFF" />
      <rect width="30" height="6" fill="#000" />
      <rect y="7" width="30" height="6" fill="#BB0000" />
      <rect y="14" width="30" height="6" fill="#006600" />
      <ellipse cx="15" cy="10" rx="2.6" ry="5.6" fill="#000" />
      <ellipse cx="15" cy="10" rx="1.4" ry="5.2" fill="#BB0000" />
    </>
  ),
  "South Africa": (
    <>
      <rect width="30" height="10" fill="#E03C31" />
      <rect y="10" width="30" height="10" fill="#001489" />
      <path d="M0 0 L12 10 L0 20 M12 10 H30" stroke="#FFFFFF" strokeWidth="7" fill="none" />
      <path d="M0 0 L12 10 L0 20 M12 10 H30" stroke="#007749" strokeWidth="4" fill="none" />
      <polygon points="0,3 8.5,10 0,17" fill="#FFB81C" />
      <polygon points="0,5 6.2,10 0,15" fill="#000" />
    </>
  ),
  Senegal: (
    <>
      {vStripes("#00853F", "#FDEF42", "#E31B23")}
      <polygon points={star(15, 10, 3)} fill="#00853F" />
    </>
  ),
  "Côte d'Ivoire": vStripes("#F77F00", "#FFFFFF", "#009E60"),
  Tanzania: (
    <>
      <polygon points="0,0 30,0 0,20" fill="#1EB53A" />
      <polygon points="30,0 30,20 0,20" fill="#00A3DD" />
      <path d="M0 20 L30 0" stroke="#FCD116" strokeWidth="8" />
      <path d="M0 20 L30 0" stroke="#000" strokeWidth="5" />
    </>
  ),
  Uganda: (
    <>
      {hStripes("#000", "#FCDC04", "#D90000", "#000", "#FCDC04", "#D90000")}
      <circle cx="15" cy="10" r="4.2" fill="#FFFFFF" />
      <circle cx="15" cy="10" r="1.8" fill="#9CA69C" />
    </>
  ),
  Rwanda: (
    <>
      <rect width="30" height="10" fill="#00A1DE" />
      <rect y="10" width="30" height="5" fill="#FAD201" />
      <rect y="15" width="30" height="5" fill="#20603D" />
      <circle cx="24" cy="4.6" r="2.4" fill="#FAD201" />
    </>
  ),
  Ethiopia: (
    <>
      {hStripes("#078930", "#FCDD09", "#DA121A")}
      <circle cx="15" cy="10" r="4.4" fill="#0F47AF" />
      <polygon points={star(15, 10, 3)} fill="#FCDD09" />
    </>
  ),
  Egypt: (
    <>
      {hStripes("#CE1126", "#FFFFFF", "#000")}
      <path d="M15 7.6 l1.6 1.4 -0.4 2.6 h-2.4 l-0.4 -2.6 z" fill="#C09300" />
    </>
  ),
  Morocco: (
    <>
      <rect width="30" height="20" fill="#C1272D" />
      <polygon
        points={[0, 2, 4, 1, 3].map((i) => star(15, 10.4, 4.6).split(" ")[i * 2]).join(" ")}
        fill="none"
        stroke="#006233"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </>
  ),
};

export function Flag({ country, className }) {
  if (country === "Other") {
    return <Earth aria-hidden className={cn("size-[18px] shrink-0 text-muted-foreground", className)} />;
  }
  const art = FLAGS[country];
  if (!art) return null;
  return (
    <svg
      viewBox="0 0 30 20"
      aria-hidden
      className={cn("h-3 w-[18px] shrink-0 overflow-hidden rounded-xs ring-1 ring-foreground/10", className)}
    >
      {art}
    </svg>
  );
}
