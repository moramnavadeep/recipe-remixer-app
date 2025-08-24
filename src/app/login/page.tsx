
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, User } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { handleCreateUser } from '@/app/actions';

export default function LoginPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();

    const handleSignIn = async () => {
        setIsLoading(true);
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            if (user) {
                // Create user in Firestore if they don't exist
                await handleCreateUser({
                    uid: user.uid,
                    email: user.email || '',
                    displayName: user.displayName || '',
                    photoURL: user.photoURL || '',
                });

                toast({
                    title: "Login Successful",
                    description: "Welcome back!",
                });
                router.push('/');
            } else {
                throw new Error("No user returned from sign-in");
            }
        } catch (error: any) {
            console.error("Firebase sign-in error:", error);
            // Handle specific errors if needed
            if (error.code === 'auth/popup-closed-by-user') {
                 toast({
                    variant: 'destructive',
                    title: 'Login Cancelled',
                    description: 'You closed the sign-in window before completing the process.',
                });
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Login Failed',
                    description: error.message || 'An unknown error occurred. Please try again.',
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <Leaf className="mx-auto h-12 w-12 text-primary" />
                    <CardTitle className="text-2xl font-bold tracking-tight font-headline mt-4">Welcome to FreshNCook</CardTitle>
                    <CardDescription>Sign in to save your recipes and manage your pantry.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                         <Button onClick={handleSignIn} className="w-full" disabled={isLoading}>
                            {isLoading ? (
                                'Signing In...'
                            ) : (
                                <>
                                    <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 173.3 58.2L358.3 127c-24.6-21.2-58.8-35.7-90.3-35.7-73.8 0-134.3 60.3-134.3 134.3s60.5 134.3 134.3 134.3c81.5 0 115.7-60.5 120.3-90.3H248v-65.7h239.2c1.3 12.8 2.3 26.6 2.3 41.5z"></path></svg>
                                    Sign In with Google
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
