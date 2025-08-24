
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { getAuth, onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { handleGetUserProfile, handleUpdateUserLocation } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile, Location } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Loader2, User as UserIcon, MapPin, LocateFixed } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
    const router = useRouter();
    const { toast } = useToast();
    const auth = getAuth(app);
    
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdatingLocation, startLocationUpdateTransition] = useTransition();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setFirebaseUser(user);
                // Add a small delay to ensure the Firebase client is ready before fetching data.
                setTimeout(async () => {
                    const profile = await handleGetUserProfile(user.uid);
                    setUserProfile(profile);
                    setIsLoading(false);
                }, 500);
            } else {
                router.push('/login');
                setIsLoading(false);
            }
        });

        return () => unsubscribe();
    }, [auth, router]);

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            toast({ title: 'Signed Out', description: 'You have been successfully signed out.' });
            router.push('/login');
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Sign Out Failed',
                description: error.message,
            });
        }
    };
    
    const onUpdateLocation = () => {
        if (!firebaseUser) return;
        
        startLocationUpdateTransition(() => {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    const location: Location = { latitude, longitude };
                    try {
                        await handleUpdateUserLocation(firebaseUser.uid, location);
                        setUserProfile(prev => prev ? { ...prev, location } : null);
                        toast({
                            title: 'Location Updated',
                            description: 'Your location has been saved successfully.',
                        });
                    } catch (error: any) {
                         toast({
                            variant: 'destructive',
                            title: 'Update Failed',
                            description: error.message || 'Could not save your location.',
                        });
                    }
                },
                (error) => {
                    toast({
                        variant: 'destructive',
                        title: 'Location Access Denied',
                        description: 'Please enable location permissions in your browser settings.',
                    });
                }
            );
        });
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <Skeleton className="mx-auto h-24 w-24 rounded-full" />
                        <Skeleton className="h-8 w-48 mx-auto mt-4" />
                        <Skeleton className="h-4 w-64 mx-auto mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!firebaseUser || !userProfile) {
        // This can happen briefly before redirecting.
        return (
             <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
                <Loader2 className="h-8 w-8 animate-spin" />
             </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    {userProfile.photoURL ? (
                        <Image
                            src={userProfile.photoURL}
                            alt={userProfile.displayName}
                            width={96}
                            height={96}
                            className="mx-auto rounded-full border-4 border-white shadow-lg"
                        />
                    ) : (
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-muted">
                            <UserIcon className="h-12 w-12 text-muted-foreground" />
                        </div>
                    )}
                    <CardTitle className="mt-4 text-2xl font-bold">{userProfile.displayName}</CardTitle>
                    <CardDescription>{userProfile.email}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Card className="bg-muted/50">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold flex items-center gap-2"><MapPin className="h-4 w-4"/> Location</h3>
                                    {userProfile.location ? (
                                        <p className="text-sm text-muted-foreground">
                                            Lat: {userProfile.location.latitude.toFixed(4)}, Lon: {userProfile.location.longitude.toFixed(4)}
                                        </p>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">Your location is not set.</p>
                                    )}
                                </div>
                                <Button onClick={onUpdateLocation} disabled={isUpdatingLocation} size="sm" variant="ghost">
                                    {isUpdatingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4"/>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                    <Button onClick={() => router.push('/')} variant="outline" className="w-full">
                        Back to App
                    </Button>
                    <Button onClick={handleSignOut} variant="destructive" className="w-full">
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
