import { InfoCardData } from '@/app/ui/components/InfoCard/info-card';
import { SHIPPING_POLICY } from '@/app/utils/brandClaims';

export const infoCardsData: InfoCardData[] = [
  {
    id: 'guaranteed-tires',
    title: 'Guaranteed Tires',
    description:
      'With us you get only high quality products plus honest professional service. Every used tire is backed by a 30-day warranty — because we stand behind what we sell.',
    iconType: 'guarantee',
  },
  {
    id: 'high-quality',
    title: 'High Quality',
    description:
      'We are your best source for quality used tires. Michelin, Continental, Toyo, Nexen, Bridgestone, Yokohama, Falken, Dunlop, Pirelli, BFGoodrich, Goodyear, Nitto, Kumho, Nankang',
    iconType: 'quality',
  },
  {
    id: 'fast-shipping',
    title: 'Fast Shipping',
    description: `${SHIPPING_POLICY} We ship through FedEx and UPS.`,
    iconType: 'shipping',
  },
  {
    id: 'certified-technicians',
    title: 'Certified Technicians',
    description:
      "Leave your car in a professional's hands. All MrGoma Tires technicians are certified by the ASE - National Automotive Service of Excellence. Come and let us show you their credentials.",
    iconType: 'certified',
  },
];
