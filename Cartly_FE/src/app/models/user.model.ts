
export interface User {
    userId: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    birthDate: string;
    createdAt: string;
    totalPurchased: number;
    membershipTier: number;
    yearlySpending: number;
}

export interface UserUpdateRequest {
    name: string;
    email: string;
    phone: string;
    address: string;
    birthDate: string;
}
