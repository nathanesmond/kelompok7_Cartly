export interface User {
    userId: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    birthDate: string;
    createdAt: string;
    totalPurchased: number;
    MembershipTier: number;
    YearlySpending: number;
}

export interface UserUpdateRequest {
    name: string;
    email: string;
    phone: string;
    address: string;
    birthDate: string;
}