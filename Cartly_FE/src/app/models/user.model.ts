
export interface User {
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
