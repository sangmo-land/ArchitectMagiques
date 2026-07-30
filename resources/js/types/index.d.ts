export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    // Null for guests — most of this site is public, so callers must narrow.
    auth: {
        user: User | null;
    };
};
