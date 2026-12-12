import { PartnerBadge } from "./icons";

// Badge proprio do parceiro real (Shopee/Lomadee/Awin), sem logo oficial.
export function CardPartner({ partner }: { partner: string }) {
  return (
    <div class="gs-partner-card">
      <PartnerBadge partner={partner} />
    </div>
  );
}
