<<<<<<< Updated upstream
=======
// AuthContext.tsx - VERSIÓN SIMPLE Y FUNCIONAL
>>>>>>> Stashed changes
"use client";
import { createContext, useContext, useEffect, ReactNode, useRef } from "react";
import { auth, googleProvider } from "@/auth/firebase";
import {
    onAuthStateChanged,
    signOut,
    User,
    signInWithEmailAndPassword,
    signInWithPopup,
    sendEmailVerification
} from "firebase/auth";
import { countLogin, getUserProfile, validateUser } from "@/api/usuariosFetch";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { useAuthStore } from "@/stores/useAuthStore";
import { authCookies } from "@/utils/authCookies";
import { useRouter } from "next/navigation";

interface AuthContextType {
    // Estados derivados del store
    isLoading: boolean;
    isAuthenticated: boolean;
    needsOnboarding: boolean;
    emailNotVerified: boolean;
    user: User | null;
    token: string | null;
    userRole: 'cliente' | 'encargado' | null;
    userProfile: any;
    hasLoadedFromStorage: boolean;

    // Estados específicos de operaciones
    isLogginIn: boolean;
    isLoggingInWithGoogle: boolean;

    // Métodos
    login: (email: string, password: string) => Promise<boolean>;
    loginWithGoogle: () => Promise<boolean>;
    logout: () => Promise<void>;
    completeOnboarding: () => Promise<void>;
    resendVerificationEmail: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const store = useAuthStore();
    const router = useRouter();
    const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

    // Referencias para estados de operaciones específicas
    const operationStatesRef = useRef({
        isLogginIn: false,
        isLoggingInWithGoogle: false,
        setIsLogginIn: (value: boolean) => {
            operationStatesRef.current.isLogginIn = value;
            store.setState({ type: 'UPDATE_LOADING' });
        },
        setIsLoggingInWithGoogle: (value: boolean) => {
            operationStatesRef.current.isLoggingInWithGoogle = value;
            store.setState({ type: 'UPDATE_LOADING' });
        }
    });

    // FLAG PARA EVITAR PROCESAMIENTO MÚLTIPLE
    const processingUsersRef = useRef(new Set<string>());

    // ============================================================================
    // FUNCIÓN SIMPLE PARA VALIDAR ROL
    // ============================================================================
<<<<<<< Updated upstream
    const validateUserRole = async (token: string): Promise<"cliente" | "encargado" | null> => {
=======
    const validateUserRole = useCallback(async (token: string): Promise<"cliente" | "encargado" | null> => {
>>>>>>> Stashed changes
        try {
            logger.log("🔍 Validando rol del usuario...");

            // 1. Intentar validar como CLIENTE
            logger.log("🔍 Validando como CLIENTE...");
            const clienteResponse = await fetch(`${URI_API}/usuarios/validate_cliente`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (clienteResponse.ok) {
                const clienteData = await clienteResponse.json();
                logger.log("📊 Respuesta CLIENTE:", clienteData);

                if (clienteData === true) {
                    logger.log("✅ Usuario validado como CLIENTE");
                    return "cliente";
                }
            }

            // 2. Intentar validar como ENCARGADO
            logger.log("🔍 Validando como ENCARGADO...");
            const encargadoResponse = await fetch(`${URI_API}/usuarios/validate_encargado`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (encargadoResponse.ok) {
                const encargadoData = await encargadoResponse.json();
                logger.log("📊 Respuesta ENCARGADO:", encargadoData);

                if (encargadoData === true) {
                    logger.log("✅ Usuario validado como ENCARGADO");
                    return "encargado";
                }
            }

            // Si ambas dan false, no tiene rol válido
            logger.log("❌ Usuario no tiene rol válido");
            return null;

        } catch (error) {
            logger.error("❌ Error validando rol:", error);
            return null;
        }
<<<<<<< Updated upstream
    };
=======
    }, [URI_API]);
>>>>>>> Stashed changes

    // ============================================================================
    // FUNCIÓN SIMPLE PARA PROCESAR USUARIO
    // ============================================================================
<<<<<<< Updated upstream
    // AGREGAR ESTOS LOGS EN LAS FUNCIONES DE AUTH:

    const processFirebaseUser = async (firebaseUser: User) => {
=======
    const processFirebaseUser = useCallback(async (firebaseUser: User) => {
>>>>>>> Stashed changes
        const userEmail = firebaseUser.email || '';

        if (processingUsersRef.current.has(userEmail)) {
            logger.log("⏭️ Usuario ya siendo procesado");
            return;
        }

        processingUsersRef.current.add(userEmail);

        try {
            logger.log("🔄 Procesando usuario:", firebaseUser.email);

            // 1. VERIFICAR EMAIL
            if (!firebaseUser.emailVerified) {
                logger.log("❌ Email no verificado");
                store.setState({
                    type: 'EMAIL_NOT_VERIFIED',
                    firebaseUser
                });
                return;
            }

            // 2. OBTENER TOKEN
<<<<<<< Updated upstream
            const token = await firebaseUser.getIdToken(true);
            logger.log("🔑 Token obtenido");
            // ✅ AGREGAR DEBUG DEL TOKEN
            logger.log("🔍 DEBUG TOKEN:", token);
            logger.log("🔍 TOKEN LENGTH:", token.length);
=======
            const token = await firebaseUser.getIdToken(true); // Siempre fresh
            logger.log("🔑 Token obtenido");
>>>>>>> Stashed changes

            // 3. VALIDAR SI USUARIO EXISTE EN BD
            const userExistsResponse = await validateUser(token);

            if (!userExistsResponse.ok || userExistsResponse.data !== true) {
                // USUARIO NO EXISTE EN BD -> ONBOARDING
                logger.log("🔄 Usuario necesita onboarding");

                authCookies.setAuthData({
                    token,
                    userEmail: firebaseUser.email || ''
                });

                // ✅ DEBUG DESPUÉS DE GUARDAR
                logger.log("🔍 TOKEN GUARDADO EN ONBOARDING:", sessionStorage.getItem('auth_token'));

                store.setState({
                    type: 'NEEDS_ONBOARDING',
                    firebaseUser,
                    token
                });
                return;
            }

            // 4. USUARIO EXISTE -> VALIDAR ROL
            logger.log("✅ Usuario existe en BD, validando rol...");
            const userRole = await validateUserRole(token);

            if (!userRole) {
                logger.error("❌ Usuario existe pero sin rol válido");
                toast.error("Error: Usuario sin permisos válidos", { duration: 3000 });
                await signOut(auth);
                return;
            }

            // 5. OBTENER PERFIL
            const profileResponse = await getUserProfile(token);
            const profile = profileResponse.ok ? profileResponse.data : null;

            // 6. GUARDAR TODO Y AUTENTICAR
            sessionStorage.setItem('auth_token', token);
            sessionStorage.setItem('auth_role', userRole);
            sessionStorage.setItem('auth_profile', JSON.stringify(profile));
            sessionStorage.setItem('auth_userEmail', firebaseUser.email || '');

<<<<<<< Updated upstream
            // ✅ DEBUG DESPUÉS DE GUARDAR AUTENTICACIÓN
            logger.log("🔍 TOKEN GUARDADO EN AUTENTICACIÓN:", sessionStorage.getItem('auth_token'));
            logger.log("🔍 ROLE GUARDADO:", sessionStorage.getItem('auth_role'));
            logger.log("🔍 EMAIL GUARDADO:", sessionStorage.getItem('auth_userEmail'));

=======
>>>>>>> Stashed changes
            store.setState({
                type: 'AUTHENTICATED',
                firebaseUser,
                token,
                role: userRole,
                profile
            });

            logger.log(`✅ Usuario autenticado como ${userRole}`);

        } catch (error) {
            logger.error("❌ Error procesando usuario:", error);
            toast.error("Error procesando usuario", { duration: 3000 });

            try {
                await signOut(auth);
            } catch { }

            authCookies.clearAuth();
            store.setState({ type: 'UNAUTHENTICATED' });

        } finally {
            setTimeout(() => {
                processingUsersRef.current.delete(userEmail);
            }, 1000);
        }
<<<<<<< Updated upstream
    };
=======
    }, [store, validateUserRole, router]);
>>>>>>> Stashed changes

    // ============================================================================
    // MÉTODOS PÚBLICOS
    // ============================================================================
    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            logger.log("🔐 Iniciando login con email/password");
            operationStatesRef.current.setIsLogginIn(true);

            const userCredential = await signInWithEmailAndPassword(auth, email, password);

            // ✅ OBTENER TOKEN INMEDIATAMENTE DESPUÉS DEL LOGIN
            const token = await userCredential.user.getIdToken(true);
            logger.log("🔑 Token obtenido en login");

            // ✅ PROCESAR USUARIO CON EL TOKEN
            await processFirebaseUser(userCredential.user);

<<<<<<< Updated upstream
            // ✅ DESPUÉS DEL PROCESAMIENTO, REDIRIGIR SEGÚN ESTADO
            const finalUserRole = store.getRole();
            if (finalUserRole) {
                logger.log(`🎯 Redirigiendo usuario ${finalUserRole}`);
                if (finalUserRole === 'cliente') {
                    router.push('/home');
                } else if (finalUserRole === 'encargado') {
                    router.push('/res/dashboard');
=======
            // Contabilizar login
            const currentToken = await userCredential.user.getIdToken();
            if (currentToken) {
                try {
                    await countLogin(currentToken);
                } catch (error) {
                    logger.error("❌ Error contabilizando login:", error);
>>>>>>> Stashed changes
                }
            } else if (store.needsOnboarding()) {
                logger.log("🎯 Redirigiendo a onboarding");
                router.push('/onboarding');
            }

<<<<<<< Updated upstream
            const userExistsResponse = await validateUser(token);

            try {
                if (userExistsResponse.data === true) {
                    await countLogin(token);
                }
            } catch (error) {
                logger.error("❌ Error contabilizando login:", error);
            }

=======
>>>>>>> Stashed changes
            return true;
        } catch (error: any) {
            logger.error("❌ Error en login:", error);
            throw error;
        } finally {
            operationStatesRef.current.setIsLogginIn(false);
        }
    };

    const loginWithGoogle = async (): Promise<boolean> => {
        try {
            logger.log("🔐 Iniciando login con Google");
            operationStatesRef.current.setIsLoggingInWithGoogle(true);

            googleProvider.addScope('email');
            googleProvider.addScope('profile');
            const result = await signInWithPopup(auth, googleProvider);

            // ✅ OBTENER TOKEN INMEDIATAMENTE DESPUÉS DEL LOGIN
            const token = await result.user.getIdToken(true);
            logger.log("🔑 Token obtenido en login con Google");

            authCookies.setAuthData({
                token,
                isGoogleUser: true,
                userEmail: result.user.email || ''
            });

<<<<<<< Updated upstream
            // ✅ PROCESAR USUARIO CON EL TOKEN
            await processFirebaseUser(result.user);

            // ✅ DESPUÉS DEL PROCESAMIENTO, REDIRIGIR SEGÚN ESTADO
            const finalUserRole = store.getRole();
            if (finalUserRole) {
                logger.log(`🎯 Redirigiendo usuario Google ${finalUserRole}`);
                if (finalUserRole === 'cliente') {
                    router.push('/home');
                } else if (finalUserRole === 'encargado') {
                    router.push('/res/dashboard');
=======
            await processFirebaseUser(result.user);

            // Contabilizar login
            const currentToken = await result.user.getIdToken();
            if (currentToken) {
                try {
                    await countLogin(currentToken);
                } catch (error) {
                    logger.error("❌ Error contabilizando login con Google:", error);
>>>>>>> Stashed changes
                }
            } else if (store.needsOnboarding()) {
                logger.log("🎯 Redirigiendo a onboarding");
                router.push('/onboarding');
            }

<<<<<<< Updated upstream
            // Contabilizar login
            try {
                await countLogin(token);
            } catch (error) {
                logger.error("❌ Error contabilizando login con Google:", error);
            }

=======
>>>>>>> Stashed changes
            return true;
        } catch (error: any) {
            logger.error("❌ Error en login con Google:", error);
            throw error;
        } finally {
            operationStatesRef.current.setIsLoggingInWithGoogle(false);
        }
    };

    const logout = async () => {
        try {
            logger.log("🚪 Cerrando sesión");

            // Limpiar todo
            processingUsersRef.current.clear();
            authCookies.clearAuth();
            store.reset();

            // Marcar logout en progreso
            processingUsersRef.current.add('__LOGOUT_IN_PROGRESS__');

            // Cerrar sesión en Firebase
            await signOut(auth);

            // Redirigir
            router.push("/login");

        } catch (error) {
            logger.error("❌ Error en logout:", error);
            authCookies.clearAuth();
            store.reset();
            window.location.href = "/login";
        }
    };

    const completeOnboarding = async () => {
        try {
            logger.log("🎉 Completando onboarding...");

            const user = store.getUser();
            if (!user) {
                throw new Error("No hay usuario para completar onboarding");
            }

            // Esperar 2 segundos para que la API sincronice
            logger.log("⏳ Esperando sincronización...");
            await new Promise(resolve => setTimeout(resolve, 2000));

<<<<<<< Updated upstream
            // ✅ OBTENER TOKEN FRESCO DESPUÉS DEL ONBOARDING
=======
            // Obtener token fresco
>>>>>>> Stashed changes
            logger.log("🔄 Obteniendo token fresco...");
            const freshToken = await user.getIdToken(true);

            // Actualizar token en storage
            sessionStorage.setItem('auth_token', freshToken);
            authCookies.setAuthData({
                token: freshToken,
                userEmail: user.email || ''
            });

<<<<<<< Updated upstream
            // ✅ RE-PROCESAR USUARIO CON EL TOKEN FRESCO PARA VERIFICAR ROL
            logger.log("🔄 Re-procesando usuario con token fresco...");
            await processFirebaseUser(user);

            // ✅ DESPUÉS DEL RE-PROCESAMIENTO, VERIFICAR ROL Y REDIRIGIR
            const finalUserRole = store.getRole();
            if (finalUserRole) {
                logger.log(`🎯 Onboarding completo, redirigiendo ${finalUserRole}`);
                // Aquí puedes agregar la lógica de redirección según el rol
                if (finalUserRole === 'cliente') {
                    router.push('/home');
                } else if (finalUserRole === 'encargado') {
                    router.push('/res/dashboard');
                }
            } else {
                // Si después del onboarding no tiene rol, hay un problema
                logger.error("❌ Usuario completó onboarding pero no tiene rol válido");
                toast.error("Error: No se pudo asignar rol de usuario", { duration: 4000 });
                await logout();
                return;
            }

=======
            // Re-procesar usuario con el token fresco
            logger.log("🔄 Re-procesando usuario...");
            await processFirebaseUser(user);

>>>>>>> Stashed changes
            logger.log("✅ Onboarding completado exitosamente");

        } catch (error) {
            logger.error("❌ Error completando onboarding:", error);

            toast.error("Error validando usuario. Volviendo al login...", {
                duration: 4000
            });

            setTimeout(async () => {
                await logout();
            }, 2000);

            throw error;
        }
    };

    const resendVerificationEmail = async () => {
        try {
            const user = store.getUser();
            if (user) {
                await sendEmailVerification(user, {
                    url: `${window.location.origin}/login`,
                    handleCodeInApp: false
                });
                toast.success("Email de verificación reenviado");
            }
        } catch (error) {
            logger.error("❌ Error reenviando email:", error);
            toast.error("Error al reenviar email");
        }
    };

    

    // ============================================================================
    // EFFECTS
    // ============================================================================
    // En el useEffect de loadInitialData del AuthContext.tsx

    useEffect(() => {
        const loadInitialData = () => {
            try {
                logger.log("📦 Cargando datos iniciales...");
<<<<<<< Updated upstream

                // ✅ CAMBIO PRINCIPAL: Usar sessionStorage en lugar de authCookies
                const savedToken = sessionStorage.getItem('auth_token');
                const savedRole = sessionStorage.getItem('auth_role') as 'cliente' | 'encargado' | null;
                const savedProfile = sessionStorage.getItem('auth_profile');
                const savedUserEmail = sessionStorage.getItem('auth_userEmail');
                const isGoogleUser = sessionStorage.getItem('auth_is_google') === 'true';

                if (savedToken && savedRole && savedProfile && savedUserEmail) {
                    logger.log("✅ Datos completos encontrados en sessionStorage");

                    // ✅ RESTAURAR ESTADO COMPLETO INMEDIATAMENTE
                    store.setState({
                        type: 'AUTHENTICATED',
                        firebaseUser: null as any,
                        token: savedToken,
                        role: savedRole,
                        profile: JSON.parse(savedProfile)
                    });

                    logger.log(`✅ Usuario restaurado como ${savedRole}`);

                } else if (savedToken) {
                    logger.log("🔄 Token encontrado - usuario necesita onboarding");
                    store.setState({
                        type: 'NEEDS_ONBOARDING',
                        firebaseUser: null as any,
                        token: savedToken
                    });
=======
                const savedData = authCookies.getAuthData();

                if (savedData.token) {
                    if (savedData.role && savedData.profile) {
                        logger.log("✅ Datos completos encontrados");
                    } else {
                        logger.log("🔄 Token encontrado - onboarding");
                    }
>>>>>>> Stashed changes
                } else {
                    logger.log("❌ No hay datos guardados");
                    store.setState({ type: 'UNAUTHENTICATED' });
                }

            } catch (error) {
                logger.error("❌ Error cargando datos:", error);
<<<<<<< Updated upstream
                // Limpiar datos corruptos
                sessionStorage.removeItem('auth_token');
                sessionStorage.removeItem('auth_role');
                sessionStorage.removeItem('auth_profile');
                sessionStorage.removeItem('auth_userEmail');
                sessionStorage.removeItem('auth_is_google');
=======
                authCookies.clearAuth();
>>>>>>> Stashed changes
                store.setState({ type: 'UNAUTHENTICATED' });
            } finally {
                store.setHasLoadedFromStorage(true);
            }
        };

        loadInitialData();
    }, []);

    useEffect(() => {
        if (!store.hasLoadedFromStorage) {
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            logger.log("🔍 onAuthStateChanged:", firebaseUser?.email || 'null');

            // Ignorar si logout en progreso
            if (processingUsersRef.current.has('__LOGOUT_IN_PROGRESS__')) {
                logger.log("🚪 Logout en progreso");
                return;
            }

            if (firebaseUser) {
                const savedData = authCookies.getAuthData();
                const userEmail = firebaseUser.email || '';

<<<<<<< Updated upstream
                // ✅ VERIFICACIÓN CLAVE: Si ya está autenticado con el mismo usuario, no hacer nada
                if (store.isAuthenticated() &&
                    store.getUser()?.email === userEmail &&
                    savedData.userEmail === userEmail) {
                    logger.log("✅ Usuario ya autenticado, saltando procesamiento");
                    return;
                }

=======
>>>>>>> Stashed changes
                const hasValidState =
                    savedData.userEmail === userEmail &&
                    (store.isAuthenticated() || store.needsOnboarding() || store.emailNotVerified());

                const isBeingProcessed = processingUsersRef.current.has(userEmail);

                if (hasValidState && !isBeingProcessed) {
                    logger.log("✅ Restaurando desde storage...");
                    if (savedData.role && savedData.profile && savedData.token) {
                        store.setState({
                            type: 'AUTHENTICATED',
                            firebaseUser,
                            token: savedData.token,
                            role: savedData.role,
                            profile: savedData.profile
                        });
                    } else if (savedData.token) {
                        store.setState({
                            type: 'NEEDS_ONBOARDING',
                            firebaseUser,
                            token: savedData.token
                        });
                    }
                } else if (!isBeingProcessed) {
                    logger.log("🔄 Procesando usuario...");
                    await processFirebaseUser(firebaseUser);
                }
            } else {
                logger.log("❌ Usuario no autenticado");
                processingUsersRef.current.delete('__LOGOUT_IN_PROGRESS__');
                processingUsersRef.current.clear();
                authCookies.clearAuth();
                store.setState({ type: 'UNAUTHENTICATED' });
            }
        });

        return () => unsubscribe();
    }, [store.hasLoadedFromStorage, processFirebaseUser]);

    // ============================================================================
    // CONTEXT VALUE
    // ============================================================================
    const contextValue: AuthContextType = {
        // Estados
        isLoading: store.isLoading(),
        isAuthenticated: store.isAuthenticated(),
        needsOnboarding: store.needsOnboarding(),
        emailNotVerified: store.emailNotVerified(),
        user: store.getUser(),
        token: store.getToken(),
        userRole: store.getRole(),
        userProfile: store.getProfile(),
        hasLoadedFromStorage: store.hasLoadedFromStorage,

        // Estados de operaciones
        isLogginIn: operationStatesRef.current.isLogginIn,
        isLoggingInWithGoogle: operationStatesRef.current.isLoggingInWithGoogle,

        // Métodos
        login,
        loginWithGoogle,
        logout,
        completeOnboarding,
        resendVerificationEmail
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};