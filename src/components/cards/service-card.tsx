import { BaseCard } from './base-card';

export type ServiceStatus = 'förslag' | 'planerad' | 'färdigt';

export type ServiceCardProps = {
  name: string;
  quotePrice: number;
  finalPrice: number | null;
  startDate: string | null;
  endDate: string | null;
  roomCount: number;
  status: ServiceStatus;
  outlined?: boolean;
  onPress?: () => void;
};

const tones = { förslag: 'blue', planerad: 'orange', färdigt: 'green' } as const;

function formatDate(value: string) {
  const date = new Date(value);
  return `${date.getDate()}/${date.getMonth() + 1}`;
}

export function ServiceCard({
  name, quotePrice, finalPrice, startDate, endDate, roomCount, status, outlined, onPress,
}: ServiceCardProps) {
  const dates = [startDate, endDate]
    .filter((date): date is string => date !== null)
    .map(formatDate)
    .join(' - ');

  return (
    <BaseCard
      title={name}
      price={finalPrice ?? quotePrice}
      topRight={roomCount > 1 ? `(${roomCount} rum)` : undefined}
      bottomRight={dates || undefined}
      tone={tones[status]}
      statusLabel={status}
      outlined={outlined}
      onPress={onPress}
    />
  );
}
