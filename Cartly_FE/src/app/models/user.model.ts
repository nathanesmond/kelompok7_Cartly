// Bentuk data profil dan membership. discountRate berupa pecahan (0.20 = 20%), sedangkan progress bernilai 0 sampai 100.


export interface User {
    membership: Membership;
    userId: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    birthDate: string;
    createdAt: string;
    membershipTier: number | string;
    yearlySpending: number;
}


export interface UserUpdateRequest {
    name: string;
    email: string;
    phone: string;
    address: string;
    birthDate: string;
}

export interface Membership {
    tier: string;
    spending: number;
    discountRate: number;
    discountLimit: number;
    nextTier: string | null;
    nextTierMinimum: number | null;
    remaining: number;
    progress: number;
}
