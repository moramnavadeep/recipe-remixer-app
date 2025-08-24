'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Leaf } from 'lucide-react';

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.804 12.8C34.661 8.966 29.698 7 24 7c-9.4 0-17 7.6-17 17s7.6 17 17 17c9.4 0 17-7.6 17-17c0-1.502-.246-2.947-.689-4.311z"/>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 13 24 13c3.059 0 5.842 1.154 7.961 3.039L38.804 12.8C34.661 8.966 29.698 7 24 7c-9.4 0-17 7.6-17 17c0 1.502.246-2.947.689-4.311z"/>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.222 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.244 44 30.026 44 24c0-1.502-.246-2.947-.689-4.311z"/>
    </svg>
);

export default function LoginPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/');
        }
    }, [user, loading, router]);

    const handleSignIn = async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            // The `useEffect` above will trigger the redirect once `useAuth` updates.
            // This check is an extra safeguard.
            if (result.user) {
                router.push('/');
            }
        } catch (error) {
            console.error("Error signing in with Google:", error);
        }
    };

    if (loading || user) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <Leaf className="mx-auto h-12 w-12 text-primary" />
                    <CardTitle className="text-2xl font-bold tracking-tight font-headline mt-4">Welcome to Recipe Remixer</CardTitle>
                    <CardDescription>Sign in to save your favorite recipes and track your activity.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleSignIn} className="w-full">
                        <GoogleIcon />
                        Sign in with Google
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
