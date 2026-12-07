import {
  Anchor,
  Boxes,
  Building2,
  Cctv,
  ClipboardList,
  Container,
  Forklift,
  Layers,
  PackageCheck,
  RefreshCw,
  Route,
  ShieldCheck,
  Warehouse,
} from "lucide-react";

export function pickFeatureIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("port")) return Anchor;
  if (lower.includes("cfs") || lower.includes("container")) return Container;
  if (lower.includes("forklift") || lower.includes("loading")) return Forklift;
  if (lower.includes("cross")) return RefreshCw;
  if (lower.includes("pallet") || lower.includes("open yard")) return Boxes;
  if (lower.includes("bulk") || lower.includes("break-bulk")) return Layers;
  if (lower.includes("stock") || lower.includes("inventory")) return PackageCheck;
  if (lower.includes("inward") || lower.includes("record") || lower.includes("dedicated")) return ClipboardList;
  if (lower.includes("cctv") || lower.includes("security") || lower.includes("guard") || lower.includes("safety")) return Cctv;
  if (lower.includes("road") || lower.includes("truck") || lower.includes("vehicle")) return Route;
  if (lower.includes("industrial") || lower.includes("hub")) return Building2;
  if (lower.includes("trust") || lower.includes("integrity") || lower.includes("commitment")) return ShieldCheck;
  if (lower.includes("efficiency")) return RefreshCw;
  if (lower.includes("customer") || lower.includes("satisfaction")) return PackageCheck;
  return Warehouse;
}
