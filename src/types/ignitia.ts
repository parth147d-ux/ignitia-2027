export interface UserDTO {
  id: string;
  name: string;
  rollNumber: string;
  userIdCode: string;
  email: string;
  college: string;
  department: string;
  year: string;
  phone: string;
  role: string;
}

export interface EventDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  clubId: string;
  club?: {
    id: string;
    slug: string;
    name: string;
    accentColor: string;
    category: string;
  };
  category: string;
  department: string;
  day: number;
  startTime: string;
  endTime: string;
  venue: string;
  feeInr: number;
  prizePool: string;
  minTeamSize: number;
  maxTeamSize: number;
  capacity: number;
  registeredCount: number;
  rules: string[];
  featured: boolean;
  imageGradient: string;
}

export interface ClubDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  accentColor: string;
  iconName: string;
  leadName: string;
  leadEmail: string;
  memberCount: number;
  points: number;
  highlights: string[];
  followerCount: number;
  eventCount: number;
  isFollowing: boolean;
  events: EventDTO[];
}

export interface PassTierDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  priceInr: number;
  originalPriceInr: number;
  perks: string[];
  accentColor: string;
  badge: string;
  isPopular: boolean;
}

export interface CartItem {
  key: string;
  itemType: "EVENT" | "PASS";
  id: string;
  title: string;
  subtitle: string;
  unitPriceInr: number;
  quantity: number;
  teamName?: string;
  teamMembers?: string[];
}

export interface TicketDTO {
  id: string;
  ticketCode: string;
  title: string;
  venue: string;
  scheduleText: string;
  holderName: string;
  holderEmail: string;
  teamName: string | null;
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
  qrSvg?: string;
}

export interface AnnouncementDTO {
  id: string;
  title: string;
  message: string;
  category: string;
  isPinned: boolean;
  createdAt: string;
}
