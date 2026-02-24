"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "../dashboard-header";
import { supabaseClient } from "@/lib/supabase/client";

type ProfileForm = {
  fullName: string;
  email: string;
  schoolName: string;
  role: string;
  title: string;
  phone: string;
  bio: string;
  avatarUrl: string;
};

type PasswordForm = {
  nextPassword: string;
  confirmPassword: string;
};

const emptyProfile: ProfileForm = {
  fullName: "",
  email: "",
  schoolName: "",
  role: "",
  title: "",
  phone: "",
  bio: "",
  avatarUrl: "",
};

const emptyPassword: PasswordForm = {
  nextPassword: "",
  confirmPassword: "",
};

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile);
  const [initialEmail, setInitialEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState<PasswordForm>(emptyPassword);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      const { data: userData, error } = await supabaseClient.auth.getUser();
      if (error || !userData.user) {
        if (active) {
          setLoading(false);
          router.push("/login");
        }
        return;
      }

      const { data } = await supabaseClient
        .from("profiles")
        .select("full_name, email, school_name, role")
        .eq("id", userData.user.id)
        .maybeSingle();

      const metadata = userData.user.user_metadata ?? {};

      if (active) {
        const nextProfile: ProfileForm = {
          fullName: data?.full_name ?? "",
          email: data?.email ?? userData.user.email ?? "",
          schoolName: data?.school_name ?? "",
          role: data?.role ?? "",
          title: metadata.title ?? "",
          phone: metadata.phone ?? "",
          bio: metadata.bio ?? "",
          avatarUrl: metadata.avatar_url ?? "",
        };
        setProfile(nextProfile);
        setInitialEmail(nextProfile.email);
        setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  const initials = useMemo(() => {
    const parts = profile.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "");
    return parts.join("") || "WS";
  }, [profile.fullName]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = async (file: File) => {
    setProfileMessage(null);
    setProfileError(null);
    setUploadingAvatar(true);

    try {
      const { data: userData, error } = await supabaseClient.auth.getUser();
      if (error || !userData.user) {
        setProfileError("You are not signed in.");
        return;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${userData.user.id}/${Date.now()}-${safeName}`;

      const upload = await supabaseClient.storage
        .from("avatars")
        .upload(path, file, {
          upsert: true,
          contentType: file.type,
        });

      if (upload.error) {
        setProfileError(upload.error.message);
        return;
      }

      const { data: publicUrlData } = supabaseClient.storage
        .from("avatars")
        .getPublicUrl(path);

      if (!publicUrlData?.publicUrl) {
        setProfileError("Unable to read uploaded image URL.");
        return;
      }

      const update = await supabaseClient.auth.updateUser({
        data: {
          title: profile.title,
          phone: profile.phone,
          bio: profile.bio,
          avatar_url: publicUrlData.publicUrl,
        },
      });

      if (update.error) {
        setProfileError(update.error.message);
        return;
      }

      setProfile((prev) => ({ ...prev, avatarUrl: publicUrlData.publicUrl }));
      setProfileMessage("Profile photo updated.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed.";
      setProfileError(message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleAvatarFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileError("Please select an image file.");
      return;
    }
    handleAvatarUpload(file);
    event.target.value = "";
  };

  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setProfile((prev) => ({ ...prev, role: event.target.value }));
  };

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileMessage(null);
    setProfileError(null);

    if (!profile.fullName || !profile.email || !profile.schoolName || !profile.role) {
      setProfileError("Full name, email, school name, and role are required.");
      return;
    }

    setSavingProfile(true);
    try {
      const { data: userData } = await supabaseClient.auth.getUser();
      if (!userData.user) {
        setProfileError("You are not signed in.");
        return;
      }

      const authUpdate = await supabaseClient.auth.updateUser({
        email: profile.email !== initialEmail ? profile.email : undefined,
        data: {
          title: profile.title,
          phone: profile.phone,
          bio: profile.bio,
          avatar_url: profile.avatarUrl,
        },
      });

      if (authUpdate.error) {
        setProfileError(authUpdate.error.message);
        return;
      }

      const { error: profileError } = await supabaseClient
        .from("profiles")
        .update({
          full_name: profile.fullName,
          email: profile.email,
          school_name: profile.schoolName,
          role: profile.role,
        })
        .eq("id", userData.user.id);

      if (profileError) {
        setProfileError(profileError.message);
        return;
      }

      setInitialEmail(profile.email);
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Update failed.";
      setProfileError(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const savePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (!passwordForm.nextPassword || !passwordForm.confirmPassword) {
      setPasswordError("Enter and confirm your new password.");
      return;
    }

    if (passwordForm.nextPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    if (passwordForm.nextPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await supabaseClient.auth.updateUser({
        password: passwordForm.nextPassword,
      });
      if (error) {
        setPasswordError(error.message);
        return;
      }
      setPasswordForm(emptyPassword);
      setPasswordMessage("Password updated successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Update failed.";
      setPasswordError(message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="page">
      <DashboardHeader>
        <section className="profile-page">
          <div className="profile-header">
            <div>
              <div className="card-title">Profile</div>
              <div className="card-subtitle">
                Update your personal details and account settings.
              </div>
            </div>
          </div>

          <div className="profile-grid">
            <div className="profile-card">
              <div className="profile-avatar-card">
                <div className="avatar-preview">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="Profile" />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div>
                  <div className="profile-name">{profile.fullName || "Your name"}</div>
                  <div className="profile-role">{profile.title || "Role title"}</div>
                </div>
              </div>
              <div className="profile-note">
                Upload a square photo for the best display.
              </div>
              <label className="file-input">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  disabled={uploadingAvatar}
                />
                <span className="ghost-btn">
                  {uploadingAvatar ? "Uploading..." : "Upload photo"}
                </span>
              </label>
            </div>

            <div className="profile-card">
              <form className="profile-form" onSubmit={saveProfile}>
                <div className="form-grid">
                  <label className="form-field">
                    Full name
                    <input
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleChange}
                      placeholder="Ava Patel"
                      disabled={loading}
                    />
                  </label>
                  <label className="form-field">
                    Email address
                    <input
                      name="email"
                      type="email"
                      value={profile.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      disabled={loading}
                    />
                  </label>
                  <label className="form-field">
                    School name
                    <input
                      name="schoolName"
                      value={profile.schoolName}
                      onChange={handleChange}
                      placeholder="Wellignton Academy"
                      disabled={loading}
                    />
                  </label>
                  <label className="form-field">
                    Role
                    <select
                      name="role"
                      value={profile.role}
                      onChange={handleRoleChange}
                      disabled={loading}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Staff">Staff</option>
                    </select>
                  </label>
                  <label className="form-field">
                    Title
                    <input
                      name="title"
                      value={profile.title}
                      onChange={handleChange}
                      placeholder="Head of Academics"
                      disabled={loading}
                    />
                  </label>
                  <label className="form-field">
                    Phone
                    <input
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      placeholder="(555) 123-4567"
                      disabled={loading}
                    />
                  </label>
                </div>

                <label className="form-field">
                  Bio
                  <textarea
                    name="bio"
                    value={profile.bio}
                    onChange={handleChange}
                    placeholder="Share a short bio..."
                    rows={3}
                    disabled={loading}
                  />
                </label>

                <label className="form-field">
                  Profile image URL
                  <input
                    name="avatarUrl"
                    value={profile.avatarUrl}
                    onChange={handleChange}
                    placeholder="https://"
                    disabled={loading}
                  />
                </label>

                {profileError ? (
                  <div className="error-block">{profileError}</div>
                ) : null}
                {profileMessage ? (
                  <div className="success-block">{profileMessage}</div>
                ) : null}

                <div className="form-actions">
                  <button className="ghost-btn" type="button" disabled={loading}>
                    Cancel
                  </button>
                  <button className="primary-btn" type="submit" disabled={savingProfile}>
                    {savingProfile ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </div>

            <div className="profile-card" id="password">
              <div className="card-title">Change password</div>
              <div className="card-subtitle">
                Use at least 8 characters and a unique password.
              </div>
              <form className="profile-form" onSubmit={savePassword}>
                <div className="form-grid">
                  <label className="form-field">
                    New password
                    <input
                      name="nextPassword"
                      type="password"
                      value={passwordForm.nextPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      disabled={loading}
                    />
                  </label>
                  <label className="form-field">
                    Confirm password
                    <input
                      name="confirmPassword"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Re-enter password"
                      disabled={loading}
                    />
                  </label>
                </div>

                {passwordError ? (
                  <div className="error-block">{passwordError}</div>
                ) : null}
                {passwordMessage ? (
                  <div className="success-block">{passwordMessage}</div>
                ) : null}

                <div className="form-actions">
                  <button className="ghost-btn" type="button" disabled={loading}>
                    Cancel
                  </button>
                  <button className="primary-btn" type="submit" disabled={savingPassword}>
                    {savingPassword ? "Updating..." : "Update password"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </DashboardHeader>
    </div>
  );
}
