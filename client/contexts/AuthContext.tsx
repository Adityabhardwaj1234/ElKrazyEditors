import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { ref, onValue, off } from "firebase/database";
import { auth, db } from "../lib/firebase";

type Role = "developer" | "admin" | "member" | "guest" | null;

export type AppUser = {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  role: Role;
  bio?: string;
  createdAt?: string;
};

type AuthContextType = {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  isDeveloper: boolean;
  isAdmin: boolean;
  isMember: boolean;
  isGuest: boolean;
  canManageUsers: boolean;
  canManageContent: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let userRefUnsub: (() => void) | null = null;
    let timeoutId: NodeJS.Timeout | null = null;
    let currentUid: string | null = null;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      // Clean up previous subscriptions
      if (userRefUnsub) {
        userRefUnsub();
        userRefUnsub = null;
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      if (!firebaseUser) {
        // not logged in
        setUser(null);
        setLoading(false);
        setInitialized(true);
        currentUid = null;
        return;
      }

      // Avoid unnecessary re-renders if same user
      if (
        currentUid === firebaseUser.uid &&
        user &&
        user.uid === firebaseUser.uid &&
        initialized
      ) {
        setLoading(false);
        return;
      }

      currentUid = firebaseUser.uid;
      setLoading(true);

      // Set timeout fallback - if no data in 5 seconds, set as guest
      timeoutId = setTimeout(() => {
        console.warn("Auth timeout - defaulting to guest role");
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName ?? null,
          role: "guest",
        });
        setLoading(false);
        setInitialized(true);
      }, 5000);

      // subscribe to /users/{uid} for role & profile
      const userRef = ref(db, `users/${firebaseUser.uid}`);
      const listener = (snap: any) => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }

        const data = snap.exists() ? snap.val() : null;
        const role: Role = data?.role ?? "guest";

        const newUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName:
            data?.displayName ?? data?.name ?? firebaseUser.displayName ?? null,
          role,
          bio: data?.bio,
          createdAt: data?.createdAt,
        };

        // Only update if user data actually changed
        setUser((prevUser) => {
          if (
            !prevUser ||
            prevUser.uid !== newUser.uid ||
            prevUser.role !== newUser.role ||
            prevUser.displayName !== newUser.displayName ||
            prevUser.email !== newUser.email ||
            prevUser.bio !== newUser.bio
          ) {
            return newUser;
          }
          return prevUser;
        });
        setLoading(false);
        setInitialized(true);
      };

      const errorListener = (err: any) => {
        console.error("AuthContext - userRef onValue error:", err);
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        // fallback to guest if DB read fails
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName ?? null,
          role: "guest",
        });
        setLoading(false);
        setInitialized(true);
      };

      onValue(userRef, listener, errorListener);
      userRefUnsub = () => off(userRef, "value", listener);
    });

    return () => {
      unsubAuth();
      if (userRefUnsub) userRefUnsub();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
    // onAuthStateChanged will handle the rest
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setInitialized(false);
  }, []);

  // Memoized computed properties
  const roleBasedProps = useMemo(() => {
    const isDeveloper = user?.role === "developer";
    const isAdmin = user?.role === "admin";
    const isMember = user?.role === "member";
    const isGuest = user?.role === "guest" || !user?.role;

    const canManageUsers = isDeveloper || isAdmin;
    const canManageContent = isDeveloper || isAdmin;

    return {
      isDeveloper,
      isAdmin,
      isMember,
      isGuest,
      canManageUsers,
      canManageContent,
    };
  }, [user?.role]);

  const contextValue = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signOutUser,
      ...roleBasedProps,
    }),
    [
      user?.uid,
      user?.role,
      user?.email,
      user?.displayName,
      loading,
      signIn,
      signOutUser,
      roleBasedProps,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
