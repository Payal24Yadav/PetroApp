import React, { createContext, useState, ReactNode } from "react";

interface Profile {
  name: string;
  email: string;
  phone: string;
}

interface ProfileContextType {
  profile: Profile;
  updateProfile: (data: Partial<Profile>) => void;
}

export const ProfileContext = createContext<ProfileContextType>({
  profile: { name: "", email: "", phone: "" },
  updateProfile: () => {},
});

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<Profile>({ name: "", email: "", phone: "" });

  const updateProfile = (data: Partial<Profile>) => {
    setProfile((prev) => ({ ...prev, ...data }));
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};
