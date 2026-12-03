import { RenewalDeskProvider } from "@/lib/renewal-desk/store";

export default function RenewalDeskLayout({ children }: { children: React.ReactNode }) {
  return <RenewalDeskProvider>{children}</RenewalDeskProvider>;
}
