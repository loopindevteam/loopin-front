import { useEffect, useRef, type MutableRefObject } from 'react';

import { auth } from '@/auth/firebase';

import { onAuthStateChanged, type User } from 'firebase/auth';

import { logger } from '@/utils/logger';

import { authCookies } from '@/utils/authCookies';

import { setAuthDataSync } from '@/utils/authCookies';

import { parseAuthUserProfile } from '@/types/auth';

import { useAuthStore } from '@/stores/useAuthStore';

import { isJwtExpired } from '@/lib/server/auth/jwt';

import { LOGOUT_IN_PROGRESS_KEY } from './types';



interface UseAuthSessionSyncOptions {

    processingUsersRef: MutableRefObject<Set<string>>;

    processFirebaseUser: (firebaseUser: User) => Promise<void>;

}



export function useAuthSessionSync({

    processingUsersRef,

    processFirebaseUser,

}: UseAuthSessionSyncOptions) {

    const hasLoadedFromStorage = useAuthStore((s) => s.hasLoadedFromStorage);

    const processFirebaseUserRef = useRef(processFirebaseUser);

    processFirebaseUserRef.current = processFirebaseUser;



    useEffect(() => {

        const loadInitialData = async () => {

            const store = useAuthStore.getState();

            try {

                const savedData = await authCookies.loadSessionFromServer();

                const parsedProfile = savedData.profile

                    ? parseAuthUserProfile(savedData.profile)

                    : undefined;



                if (savedData.token && savedData.role && parsedProfile && savedData.userEmail) {
                    if (isJwtExpired(savedData.token)) {
                        await authCookies.clearAuth();
                        store.setEncargadoSetup(null);
                        store.setState({ type: 'UNAUTHENTICATED' });
                    } else {
                        store.setEncargadoSetup(savedData.encargadoSetup ?? null);

                        store.setState({
                            type: 'AUTHENTICATED',
                            firebaseUser: null,
                            token: savedData.token,
                            role: savedData.role,
                            profile: parsedProfile,
                        });
                    }
                } else if (savedData.token) {
                    if (isJwtExpired(savedData.token)) {
                        await authCookies.clearAuth();
                        store.setState({ type: 'UNAUTHENTICATED' });
                    } else {
                        store.setState({
                            type: 'NEEDS_ONBOARDING',
                            firebaseUser: null,
                            token: savedData.token,
                        });
                    }

                } else {

                    store.setState({ type: 'UNAUTHENTICATED' });

                }

            } catch (error) {

                logger.error('Error cargando sesión desde cookie', error, { category: 'auth' });

                store.setState({ type: 'UNAUTHENTICATED' });

            } finally {

                store.setHasLoadedFromStorage(true);

            }

        };



        void loadInitialData();

    }, []);



    useEffect(() => {

        if (!hasLoadedFromStorage) {

            return;

        }



        let isFirstFirebaseCallback = true;

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            try {
            if (processingUsersRef.current.has(LOGOUT_IN_PROGRESS_KEY)) {

                return;

            }



            const store = useAuthStore.getState();



            if (firebaseUser) {

                const savedData = await authCookies.getAuthData();

                const userEmail = firebaseUser.email || '';



                if (

                    store.isAuthenticated() &&

                    store.getUser()?.email === userEmail &&

                    savedData.userEmail === userEmail

                ) {

                    return;

                }



                const hasValidState =

                    savedData.userEmail === userEmail &&

                    (store.isAuthenticated() || store.needsOnboarding() || store.emailNotVerified());



                const isBeingProcessed = processingUsersRef.current.has(userEmail);



                if (hasValidState && !isBeingProcessed) {

                    const restoredProfile = savedData.profile

                        ? parseAuthUserProfile(savedData.profile)

                        : undefined;



                    if (savedData.role && restoredProfile && savedData.token) {

                        store.setState({

                            type: 'AUTHENTICATED',

                            firebaseUser,

                            token: savedData.token,

                            role: savedData.role,

                            profile: restoredProfile,

                        });

                    } else if (savedData.token) {

                        store.setState({

                            type: 'NEEDS_ONBOARDING',

                            firebaseUser,

                            token: savedData.token,

                        });

                    }



                    const freshToken = await firebaseUser.getIdToken(false);

                    if (freshToken && freshToken !== savedData.token) {

                        setAuthDataSync({

                            token: freshToken,

                            role: savedData.role,

                            profile: restoredProfile,

                            userEmail: savedData.userEmail,

                            isGoogleUser: savedData.isGoogleUser,

                        });

                    }

                } else if (!isBeingProcessed) {

                    await processFirebaseUserRef.current(firebaseUser);

                }

            } else {

                processingUsersRef.current.delete(LOGOUT_IN_PROGRESS_KEY);

                processingUsersRef.current.clear();



                if (store.state.type === 'UNAUTHENTICATED') {

                    return;

                }



                await authCookies.clearAuth();

                store.setState({ type: 'UNAUTHENTICATED' });

            }
            } catch (error) {
                logger.error('Error en sync de sesión Firebase', error, { category: 'auth' });
            } finally {
                if (isFirstFirebaseCallback) {
                    isFirstFirebaseCallback = false;
                    useAuthStore.getState().setHasResolvedFirebaseAuth(true);
                }
            }

        });



        return () => unsubscribe();

    }, [hasLoadedFromStorage, processingUsersRef]);

}
