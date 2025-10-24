export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'edited';

export type Offer = {
  id: string;
  requestId: string;
  requestOwnerId: string; // denormalize: Bana Gelen Teklifler için şart
  sellerId: string;
  sellerDisplayName?: string | null;
  price: number;
  etaDays: number;
  status: OfferStatus;
  createdAt?: import('firebase/firestore').Timestamp;
  updatedAt?: import('firebase/firestore').Timestamp;
  sellerVerified?: boolean;
};

export type BuyerRequest = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  gender?: 'Erkek' | 'Kadın' | 'Unisex' | null;
  priceMin?: number | null;
  priceMax?: number | null;
  city: string;
  district?: string | null;
  tags?: string[];
  images?: string[];
  createdAt?: import('firebase/firestore').Timestamp;
  updatedAt?: import('firebase/firestore').Timestamp;
  status: 'open' | 'closed';
};
