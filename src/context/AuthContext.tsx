// AuthContext.tsx - CORREGIDO
"use client";
import { createContext, useContext, useEffect, ReactNode, useRef, useCallback } from "react";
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
    
    // 🆕 NUEVOS: Estados específicos de operaciones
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
    
    // 🆕 NUEVOS: Referencias para estados de operaciones específicas
    const operationStatesRef = useRef({
        isLogginIn: false,
        isLoggingInWithGoogle: false,
        setIsLogginIn: (value: boolean) => {
            operationStatesRef.current.isLogginIn = value;
            // Forzar re-render
            store.setState({ type: 'UPDATE_LOADING' });
        },
        setIsLoggingInWithGoogle: (value: boolean) => {
            operationStatesRef.current.isLoggingInWithGoogle = value;
            // Forzar re-render
            store.setState({ type: 'UPDATE_LOADING' });
        }
    });

    // 🆕 CACHÉ PERSISTENTE USANDO useRef (NO SE RECREA EN CADA RENDER)
    const validationCacheRef = useRef(new Map<string, {
        result: any;
        timestamp: number;
        expiry: number;
    }>());
    
    // 🆕 FLAG PARA EVITAR PROCESAMIENTO MÚLTIPLE
    const processingUsersRef = useRef(new Set<string>());
    const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

    // 🆕 MÉTODOS PARA MANEJAR CACHÉ (MEMOIZADOS)
    const getCachedValidation = useCallback((key: string) => {
        const cached = validationCacheRef.current.get(key);
        if (cached && Date.now() < cached.timestamp + cached.expiry) {
            logger.log(`📦 Usando caché para: ${key}`);
            return cached.result;
        }
        return null;
    }, []);

    const setCachedValidation = useCallback((key: string, result: any) => {
        validationCacheRef.current.set(key, {
            result,
            timestamp: Date.now(),
            expiry: CACHE_DURATION
        });
    }, []);

    // ============================================================================
    // FUNCIONES DE VALIDACIÓN (CON CACHÉ PERSISTENTE)
    // ============================================================================
    const validateUserRole = useCallback(async (token: string): Promise<"cliente" | "encargado" | null> => {
        const cacheKey = `validate_role_${token.slice(-10)}`;
        const cached = getCachedValidation(cacheKey);
        if (cached !== null) {
            return cached;
        }

        try {
            logger.log("🔍 Validando rol del usuario...");
            
            // 1. Intentar validar como CLIENTE primero
            const clienteResponse = await fetch(`${URI_API}/usuarios/validate_cliente`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const clienteData = await clienteResponse.json();
            if (clienteData) {
                logger.log("✅ CLIENTE validado exitosamente:", clienteData);
                setCachedValidation(cacheKey, "cliente");
                return "cliente";
            }

            // 2. Si no es cliente, intentar validar como ENCARGADO
            const encargadoResponse = await fetch(`${URI_API}/usuarios/validate_encargado`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const encargadoData = await encargadoResponse.json();
            if (encargadoData) {
                logger.log("✅ ENCARGADO validado exitosamente:", encargadoData);
                setCachedValidation(cacheKey, "encargado");
                return "encargado";
            }

            setCachedValidation(cacheKey, null);
            return null;
        } catch (error) {
            logger.error("❌ Error validando rol:", error);
            setCachedValidation(cacheKey, null);
            return null;
        }
    }, [URI_API, getCachedValidation, setCachedValidation]);

    const validateUserInDB = useCallback(async (token: string) => {
        const cacheKey = `validate_user_${token.slice(-10)}`;
        const cached = getCachedValidation(cacheKey);
        if (cached !== null) {
            return cached;
        }

        try {
            const response = await validateUser(token);
            let result;
            
            if (response.ok) {
                const data = response.data;
                if (data === true || (typeof data === 'object' && data.exists === true)) {
                    const roleValidation = await validateUserRole(token);
                    if (roleValidation) {
                        const profileResponse = await getUserProfile(token);
                        const profile = profileResponse.ok ? profileResponse.data : null;
                        result = { exists: true, role: roleValidation, profile };
                    } else {
                        result = { exists: false, role: null, profile: null };
                    }
                } else {
                    result = { exists: false, role: null, profile: null };
                }
            } else {
                result = { exists: false, role: null, profile: null };
            }

            setCachedValidation(cacheKey, result);
            return result;
        } catch (error) {
            logger.error("❌ Error validando usuario:", error);
            const result = { exists: false, role: null, profile: null };
            setCachedValidation(cacheKey, result);
            return result;
        }
    }, [getCachedValidation, setCachedValidation, validateUserRole]);

    const processFirebaseUser = useCallback(async (firebaseUser: User) => {
        const userEmail = firebaseUser.email || '';
        
        if (processingUsersRef.current.has(userEmail)) {
            logger.log("⏭️ Usuario ya está siendo procesado, saltando...");
            return;
        }

        processingUsersRef.current.add(userEmail);

        try {
            logger.log("🔄 Procesando usuario de Firebase:", firebaseUser.email);
            
            if (!firebaseUser.emailVerified) {
                logger.log("❌ Email no verificado");
                store.setState({
                    type: 'EMAIL_NOT_VERIFIED',
                    firebaseUser
                });
                return;
            }

            const token = await firebaseUser.getIdToken();
            const validation = await validateUserInDB(token);

            if (validation.exists && validation.role && validation.profile) {
                sessionStorage.setItem('auth_token', token);
                sessionStorage.setItem('auth_role', validation.role);
                sessionStorage.setItem('auth_profile', JSON.stringify(validation.profile));
                sessionStorage.setItem('auth_userEmail', firebaseUser.email || '');

                store.setState({
                    type: 'AUTHENTICATED',
                    firebaseUser,
                    token,
                    role: validation.role as 'cliente' | 'encargado',
                    profile: validation.profile
                });
            } else {
                authCookies.setAuthData({
                    token,
                    userEmail: firebaseUser.email || ''
                });

                store.setState({
                    type: 'NEEDS_ONBOARDING',
                    firebaseUser,
                    token
                });
            }
        } catch (error) {
            logger.error("❌ Error procesando usuario:", error);
            store.setState({ type: 'UNAUTHENTICATED' });
        } finally {
            setTimeout(() => {
                processingUsersRef.current.delete(userEmail);
            }, 3000);
        }
    }, [store, validateUserInDB]);

    // ============================================================================
    // MÉTODOS PÚBLICOS CON LOADING STATES
    // ============================================================================
    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            logger.log("🔐 Iniciando login con email/password");
            
            // 🆕 MARCAR COMO LOADING
            operationStatesRef.current.setIsLogginIn(true);
            
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            await processFirebaseUser(userCredential.user);
            
            const currentToken = await userCredential.user.getIdToken();
            if (currentToken) {
                try {
                    await countLogin(currentToken);
                    logger.log("✅ Login contabilizado correctamente");
                } catch (error) {
                    logger.error("❌ Error contabilizando login:", error);
                }
            }
            
            return true;
        } catch (error: any) {
            logger.error("❌ Error en login:", error);
            throw error;
        } finally {
            // 🆕 LIMPIAR LOADING STATE
            operationStatesRef.current.setIsLogginIn(false);
        }
    };

    const loginWithGoogle = async (): Promise<boolean> => {
        try {
            logger.log("🔐 Iniciando login con Google");
            
            // 🆕 MARCAR COMO LOADING
            operationStatesRef.current.setIsLoggingInWithGoogle(true);
            
            googleProvider.addScope('email');
            googleProvider.addScope('profile');
            const result = await signInWithPopup(auth, googleProvider);

            authCookies.setAuthData({
                token: '',
                isGoogleUser: true,
                userEmail: result.user.email || ''
            });
            
            await processFirebaseUser(result.user);
            
            const currentToken = await result.user.getIdToken();
            if (currentToken) {
                try {
                    await countLogin(currentToken);
                    logger.log("✅ Login con Google contabilizado correctamente");
                } catch (error) {
                    logger.error("❌ Error contabilizando login con Google:", error);
                }
            }
            
            return true;
        } catch (error: any) {
            logger.error("❌ Error en login con Google:", error);
            throw error;
        } finally {
            // 🆕 LIMPIAR LOADING STATE
            operationStatesRef.current.setIsLoggingInWithGoogle(false);
        }
    };

    const logout = async () => {
        try {
            logger.log("🚪 Cerrando sesión");
            validationCacheRef.current.clear();
            processingUsersRef.current.clear();
            
            await signOut(auth);
            authCookies.clearAuth();
            store.reset();
            
            setTimeout(() => {
                router.push("/login");
            }, 2000);
        } catch (error) {
            logger.error("❌ Error en logout:", error);
            validationCacheRef.current.clear();
            processingUsersRef.current.clear();
            authCookies.clearAuth();
            store.reset();
            toast.error("Error al cerrar sesión. Redirigiendo...", { duration: 2000 });
            setTimeout(() => {
                router.push("/login");
            }, 1500);
        }
    };

    const completeOnboarding = async () => {
        try {
            logger.log("🎉 Completando onboarding");
            validationCacheRef.current.clear();
            processingUsersRef.current.clear();
            const user = store.getUser();
            if (user) {
                await processFirebaseUser(user);
            }
        } catch (error) {
            logger.error("❌ Error completando onboarding:", error);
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
    useEffect(() => {
        const loadInitialData = () => {
            try {
                logger.log("📦 Cargando datos iniciales...");
                const savedData = authCookies.getAuthData();
                if (savedData.token) {
                    if (savedData.role && savedData.profile) {
                        logger.log("✅ Datos completos encontrados en storage");
                    } else {
                        logger.log("🔄 Token encontrado - usuario en onboarding");
                    }
                } else {
                    logger.log("❌ No hay datos en storage");
                    store.setState({ type: 'UNAUTHENTICATED' });
                }
            } catch (error) {
                logger.error("❌ Error cargando datos iniciales:", error);
                authCookies.clearAuth();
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
            
            if (firebaseUser) {
                const savedData = authCookies.getAuthData();
                const userEmail = firebaseUser.email || '';
                
                const hasValidState =
                    savedData.userEmail === userEmail &&
                    (store.isAuthenticated() || store.needsOnboarding() || store.emailNotVerified());
                
                const isBeingProcessed = processingUsersRef.current.has(userEmail);

                if (hasValidState && !isBeingProcessed) {
                    logger.log("✅ Usuario ya tiene estado válido, restaurando desde storage...");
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
                    logger.log("🔄 Procesando usuario nuevo o estado inválido...");
                    await processFirebaseUser(firebaseUser);
                }
            } else {
                logger.log("❌ Usuario no autenticado en Firebase");
                validationCacheRef.current.clear();
                processingUsersRef.current.clear();
                authCookies.clearAuth();
                store.setState({ type: 'UNAUTHENTICATED' });
            }
        });

        return () => unsubscribe();
    }, [store.hasLoadedFromStorage]);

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
        
        // 🆕 NUEVOS: Estados específicos de operaciones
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