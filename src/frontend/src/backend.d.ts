import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type TransactionId = bigint;
export interface UserProfile {
    transactionIds: Array<TransactionId>;
    balance: number;
    displayName: string;
    upiId: string;
}
export interface Transaction {
    id: TransactionId;
    status: Variant_success_failed;
    transactionType: Variant_sent_received;
    recipientUpiId: string;
    timestamp: bigint;
    counterpartyUpiId: string;
    amount: number;
    senderUpiId: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_sent_received {
    sent = "sent",
    received = "received"
}
export enum Variant_success_failed {
    success = "success",
    failed = "failed"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrUpdateUpiId(displayName: string, upiId: string): Promise<void>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardData(): Promise<{
        balance: number;
        recentTransactions: Array<Transaction>;
    }>;
    getTransactionById(transactionId: TransactionId): Promise<Transaction | null>;
    getUserByUpiId(upiId: string): Promise<UserProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMoney(recipientUpiId: string, amount: number): Promise<TransactionId>;
}
