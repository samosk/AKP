import { BaseCard } from './base-card';

export type ProductStatus = 'förslag' | 'favorit' | 'köpt';
export type ProductUnit = 'st' | 'm' | 'm2' | 'm3' | 'kg' | 'l' | 'pkt';

export type ProductCardProps = {
  name: string;
  totalPrice: number | null;
  amount: number;
  unit: ProductUnit;
  roomCount: number;
  label?: string; // ersätter rumstexten, t.ex. "verktyg"
  status: ProductStatus;
  outlined?: boolean;
  onPress?: () => void;
};

const tones = { förslag: 'blue', favorit: 'orange', köpt: 'green' } as const;

export function ProductCard({
  name, totalPrice, amount, unit, roomCount, label, status, outlined, onPress,
}: ProductCardProps) {
  const rooms = roomCount > 1 ? `${roomCount} rum` : undefined;
  const topText = label ?? rooms;

  return (
    <BaseCard
      title={name}
      price={totalPrice}
      detail={`${amount} ${unit}`}
      topRight={topText && `(${topText})`}
      tone={tones[status]}
      statusLabel={status}
      outlined={outlined}
      onPress={onPress}
    />
  );
}
