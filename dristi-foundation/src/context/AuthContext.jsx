import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState(null);
  const [adminMfaEnabled, setAdminMfaEnabled] = useState(false);
  const [assuranceLevel, setAssuranceLevel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    let profileRequest = 0;

    const loadProfile = async (currentUser) => {
      const request = ++profileRequest;
      if (!currentUser) {
        setRole(null);
        setAdminMfaEnabled(false);
        setProfile(null);
        setAssuranceLevel(null);
        setLoading(false);
        return;
      }

      try {
        let profileResult = await supabase
          .from("profiles")
          .select("id, full_name, phone, address, role, admin_mfa_enabled")
          .eq("id", currentUser.id)
          .maybeSingle();

        // If the DB hasn't had the admin_mfa_enabled migration yet, fall back cleanly
        if (
          profileResult.error &&
          /admin_mfa_enabled/i.test(profileResult.error.message || "")
        ) {
          profileResult = await supabase
            .from("profiles")
            .select("id, full_name, phone, address, role")
            .eq("id", currentUser.id)
            .maybeSingle();
        }

        const assuranceResult = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

        if (!active || request !== profileRequest) return;

        if (!assuranceResult.error) {
          setAssuranceLevel(assuranceResult.data.currentLevel);
        } else {
          console.warn("Could not read MFA assurance level:", assuranceResult.error.message);
          setAssuranceLevel(null);
        }

        if (profileResult.error) {
          console.warn("Could not load profile from profiles table:", profileResult.error.message);
          setProfile(null);
          setRole(null);
          setAdminMfaEnabled(false);
          setAuthError(`Unable to load account profile: ${profileResult.error.message}`);
        } else if (!profileResult.data) {
          // User exists in auth.users but has no row in profiles
          const newProfile = {
            id: currentUser.id,
            full_name:
              currentUser.user_metadata?.full_name ||
              currentUser.email?.split("@")[0] ||
              "Citizen",
            phone: currentUser.user_metadata?.phone || "",
            address: currentUser.user_metadata?.address || "",
            role: "user",
          };

          const { data: created, error: createError } = await supabase
            .from("profiles")
            .insert(newProfile)
            .select()
            .maybeSingle();

          if (createError) {
            console.warn("Could not create missing user profile:", createError.message);
          }
          setProfile(created || newProfile);
          setRole(created?.role || "user");
          setAdminMfaEnabled(created?.admin_mfa_enabled === true);
          setAuthError("");
        } else {
          setProfile(profileResult.data);
          setRole(profileResult.data.role || "user");
          setAdminMfaEnabled(profileResult.data.admin_mfa_enabled === true);
          setAuthError("");
        }
      } catch (err) {
        console.error("Profile load exception:", err);
        setRole(null);
        setAdminMfaEnabled(false);
        setAssuranceLevel(null);
        setProfile(null);
        setAuthError(err.message || "Unable to verify account session.");
      } finally {
        if (active && request === profileRequest) {
          setLoading(false);
        }
      }
    };

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        setAuthError("");
        if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
          setLoading(true);
        }
        setTimeout(() => {
          if (active) void loadProfile(currentUser);
        }, 0);
      },
    );

    return () => {
      active = false;
      profileRequest += 1;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
    setRole(null);
    setAdminMfaEnabled(false);
    setAssuranceLevel(null);
    setAuthError("");
  };

  const refreshAssuranceLevel = async () => {
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) throw error;
    setAssuranceLevel(data.currentLevel);
    return data.currentLevel;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isAdmin: role === "admin",
        adminMfaEnabled,
        assuranceLevel,
        refreshAssuranceLevel,
        loading,
        authError,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
