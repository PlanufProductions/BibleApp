import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { SaveStatus } from "../state/useAppState";
import type { StaffProfile, User } from "../types";
import { primaryNav } from "./navigation";
import { SpeechInput } from "./SpeechInput";

interface AppShellProps {
  path: string;
  currentUser: User;
  currentProfile?: StaffProfile;
  users: User[];
  unreadCount: number;
  saveStatus: SaveStatus;
  authReady: boolean;
  authUser: { uid: string; email: string | null } | null;
  onLogin: (username: string, password: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onNavigate: (path: string) => void;
  onSwitchUser: (userId: string) => void;
  onUpdateProfile: (updates: Partial<StaffProfile>) => void;
  onUploadOwnProfileImage: (files: FileList | null) => Promise<void>;
  onChangePassword: (password: string) => Promise<void>;
  children: ReactNode;
}

function getInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ProfileAvatar({ profile, displayName }: { profile?: StaffProfile; displayName: string }) {
  const src = profile?.profileImageDownloadUrl ?? profile?.profileImageDataUrl ?? "";
  return src ? (
    <span className="profile-avatar has-photo">
      <img src={src} alt={`${displayName} profile`} />
    </span>
  ) : (
    <span className="profile-avatar">{getInitials(displayName)}</span>
  );
}

function getRememberedUsername(): string {
  try {
    return window.localStorage.getItem("planuf-last-username") ?? "";
  } catch {
    return "";
  }
}

function rememberUsername(username: string): void {
  try {
    const cleaned = username.trim();
    if (cleaned) window.localStorage.setItem("planuf-last-username", cleaned);
  } catch {
    // Local storage can be blocked in private browsing. Firebase persistence still handles the signed-in session.
  }
}

export function AppShell({
  path,
  currentUser,
  currentProfile,
  users,
  unreadCount,
  saveStatus,
  authReady,
  authUser,
  onLogin,
  onLogout,
  onNavigate,
  onSwitchUser: _onSwitchUser,
  onUpdateProfile,
  onUploadOwnProfileImage,
  onChangePassword,
  children
}: AppShellProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [loginDraft, setLoginDraft] = useState(() => ({ username: getRememberedUsername(), password: "" }));
  const [loginError, setLoginError] = useState("");
  const [profileDraft, setProfileDraft] = useState({
    displayName: currentProfile?.displayName ?? currentUser.displayName,
    email: currentProfile?.email ?? "",
    phone: currentProfile?.phone ?? "",
    notes: currentProfile?.notes ?? ""
  });
  const [passwordDraft, setPasswordDraft] = useState({ next: "", confirm: "" });
  const [profileUploadStatus, setProfileUploadStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");

  useEffect(() => {
    setProfileDraft({
      displayName: currentProfile?.displayName ?? currentUser.displayName,
      email: currentProfile?.email ?? "",
      phone: currentProfile?.phone ?? "",
      notes: currentProfile?.notes ?? ""
    });
    setLoginDraft((draft) => ({ ...draft, username: draft.username || currentUser.username || "" }));
  }, [currentProfile, currentUser.displayName, currentUser.username]);

  const displayName = currentProfile?.displayName ?? currentUser.displayName;
  const displayUsername = currentUser.username.charAt(0).toUpperCase() + currentUser.username.slice(1);

  const loginEnabledUsers = useMemo(
    () => users.filter((user) => user.active && user.loginEnabled),
    [users]
  );

  function saveProfile() {
    onUpdateProfile({
      displayName: profileDraft.displayName,
      nickname: profileDraft.displayName,
      email: profileDraft.email,
      phone: profileDraft.phone,
      notes: profileDraft.notes
    });
    setUpdatingProfile(false);
  }

  async function savePassword() {
    if (!passwordDraft.next || passwordDraft.next !== passwordDraft.confirm) return;
    setPasswordStatus("Updating password...");
    try {
      await onChangePassword(passwordDraft.next);
      setPasswordDraft({ next: "", confirm: "" });
      setPasswordStatus("Password updated.");
    } catch (error) {
      setPasswordStatus(error instanceof Error ? error.message : "Password update failed.");
    }
  }

  async function logout() {
    setProfileOpen(false);
    setUpdatingProfile(false);
    await onLogout();
  }

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    try {
      await onLogin(loginDraft.username, loginDraft.password);
      rememberUsername(loginDraft.username);
      setLoginDraft({ username: loginDraft.username, password: "" });
      onNavigate("/");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Login failed. Check the username and password.");
    }
  }

  async function uploadOwnProfileImage(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setProfileUploadStatus("Uploading profile image...");
    try {
      await onUploadOwnProfileImage(files);
      setProfileUploadStatus("Profile image uploaded.");
    } catch (error) {
      setProfileUploadStatus(error instanceof Error ? error.message : "Profile image upload failed.");
    }
  }

  if (!authReady) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <span className="brand-mark" aria-hidden="true">P</span>
          <h1>Planuf Productions</h1>
          <p>Checking Firebase login...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="login-screen">
        <form className="login-card" onSubmit={login}>
          <span className="brand-mark" aria-hidden="true">P</span>
          <h1>Planuf Productions</h1>
          <p>Log in with the username and password created by an admin. This device will stay signed in unless you log out or clear site data.</p>
          <label>
            Username
            <input
              value={loginDraft.username}
              onChange={(event) => setLoginDraft({ ...loginDraft, username: event.target.value })}
              list="planuf-login-users"
              autoComplete="username"
            />
          </label>
          <datalist id="planuf-login-users">
            {loginEnabledUsers.map((user) => (
              <option key={user.id} value={user.username} />
            ))}
          </datalist>
          <label>
            Password
            <input
              type="password"
              value={loginDraft.password}
              onChange={(event) => setLoginDraft({ ...loginDraft, password: event.target.value })}
              autoComplete="current-password"
            />
          </label>
          {loginError ? <span className="form-error">{loginError}</span> : null}
          <button className="primary" type="submit">Log In</button>
          <small>The Firebase email is generated internally from the username. Users do not need to type the hidden email address.</small>
          <small>On iPhone, iPad and Mac, saving this login to iCloud Keychain lets Safari/Chrome use Face ID or Touch ID to fill it. The web app itself does not directly scan faces.</small>
          <small>{saveStatus}</small>
        </form>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <button className="brand" type="button" onClick={() => onNavigate("/")}> 
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>
            <strong>Planuf</strong>
            <small>Productions</small>
          </span>
        </button>
        <nav className="nav-tabs" aria-label="Main navigation">
          {primaryNav.map((item) => {
            const active = item.path === "/" ? path === "/" : path === item.path || path.startsWith(`${item.path}/`);
            const isMessages = item.path === "/messages";
            return (
              <button
                className={`nav-tab ${active ? "active" : ""}`}
                key={item.path}
                type="button"
                onClick={() => onNavigate(item.path)}
              >
                <span>{item.label}</span>
                {isMessages && unreadCount > 0 ? <strong className="nav-unread-dot" aria-label={`${unreadCount} unread messages`} /> : null}
              </button>
            );
          })}
        </nav>
        <div className="header-actions">
          <span className="save-pill">{saveStatus}</span>
          <div className="profile-menu-wrap">
            <button className="profile-button" type="button" onClick={() => setProfileOpen((open) => !open)}>
              <ProfileAvatar profile={currentProfile} displayName={displayName} />
              <span>{displayName}</span>
            </button>
            {profileOpen ? (
              <div className="profile-popover">
                {!updatingProfile ? (
                  <>
                    <div className="profile-popover-header">
                      <ProfileAvatar profile={currentProfile} displayName={displayName} />
                      <div>
                        <strong>{displayName}</strong>
                        <span>{currentUser.role}</span>
                      </div>
                    </div>
                    <div className="profile-readonly-details">
                      <span><strong>Username</strong>{displayUsername}</span>
                      <span><strong>Email</strong>{currentProfile?.email || "Not added"}</span>
                      <span><strong>Phone</strong>{currentProfile?.phone || "Not added"}</span>
                    </div>
                    {currentUser.role === "Admin" ? (
                      <div className="admin-menu-grid admin-menu-grid-flat" aria-label="Admin tools">
                        <button type="button" onClick={() => { onNavigate("/admin/users"); setProfileOpen(false); }}>
                          People and Logins
                        </button>
                        <button type="button" onClick={() => { onNavigate("/admin/rates"); setProfileOpen(false); }}>
                          Budget Rate Card
                        </button>
                        <button type="button" onClick={() => { onNavigate("/admin/equipment"); setProfileOpen(false); }}>
                          Equipment Catalogue
                        </button>
                        <button type="button" onClick={() => { onNavigate("/admin/suppliers"); setProfileOpen(false); }}>
                          Suppliers and Contacts
                        </button>
                        <button type="button" onClick={() => { onNavigate("/admin/scheduling-defaults"); setProfileOpen(false); }}>
                          Scheduling Defaults
                        </button>
                      </div>
                    ) : null}
                    <div className="profile-menu-actions">
                      <button className="secondary" type="button" onClick={() => setUpdatingProfile(true)}>
                        Update Profile
                      </button>
                      <button className="secondary danger-button" type="button" onClick={logout}>
                        Log Out
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="profile-popover-header">
                      <ProfileAvatar profile={currentProfile} displayName={displayName} />
                      <div>
                        <strong>Update Profile</strong>
                        <span>Edit your own contact details, image and password.</span>
                      </div>
                    </div>
                    <label>
                      Profile image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          void uploadOwnProfileImage(event.target.files);
                          event.currentTarget.value = "";
                        }}
                      />
                    </label>
                    {profileUploadStatus ? <small>{profileUploadStatus}</small> : null}
                    <label>
                      Profile Name
                      <div className="dictation-wrap">
                        <input
                          value={profileDraft.displayName}
                          onChange={(event) => setProfileDraft({ ...profileDraft, displayName: event.target.value })}
                        />
                        <SpeechInput
                          onText={(text) =>
                            setProfileDraft({
                              ...profileDraft,
                              displayName: profileDraft.displayName ? `${profileDraft.displayName} ${text}` : text
                            })
                          }
                        />
                      </div>
                    </label>
                    <label>
                      Email
                      <div className="dictation-wrap">
                        <input
                          value={profileDraft.email}
                          onChange={(event) => setProfileDraft({ ...profileDraft, email: event.target.value })}
                        />
                        <SpeechInput
                          onText={(text) =>
                            setProfileDraft({
                              ...profileDraft,
                              email: profileDraft.email ? `${profileDraft.email} ${text}` : text
                            })
                          }
                        />
                      </div>
                    </label>
                    <label>
                      Phone
                      <div className="dictation-wrap">
                        <input
                          value={profileDraft.phone}
                          onChange={(event) => setProfileDraft({ ...profileDraft, phone: event.target.value })}
                        />
                        <SpeechInput
                          onText={(text) =>
                            setProfileDraft({
                              ...profileDraft,
                              phone: profileDraft.phone ? `${profileDraft.phone} ${text}` : text
                            })
                          }
                        />
                      </div>
                    </label>
                    <label>
                      Profile notes
                      <div className="dictation-wrap textarea-wrap">
                        <textarea
                          value={profileDraft.notes}
                          onChange={(event) => setProfileDraft({ ...profileDraft, notes: event.target.value })}
                        />
                        <SpeechInput
                          onText={(text) =>
                            setProfileDraft({
                              ...profileDraft,
                              notes: profileDraft.notes ? `${profileDraft.notes}\n${text}` : text
                            })
                          }
                        />
                      </div>
                    </label>
                    <div className="password-box">
                      <strong>Change Password</strong>
                      {currentUser.passwordResetRequired ? <span>Temporary password needs changing.</span> : null}
                      <input
                        type="password"
                        placeholder="New password"
                        value={passwordDraft.next}
                        onChange={(event) => setPasswordDraft({ ...passwordDraft, next: event.target.value })}
                        autoComplete="new-password"
                      />
                      <input
                        type="password"
                        placeholder="Confirm password"
                        value={passwordDraft.confirm}
                        onChange={(event) => setPasswordDraft({ ...passwordDraft, confirm: event.target.value })}
                        autoComplete="new-password"
                      />
                      <button
                        className="secondary"
                        type="button"
                        disabled={!passwordDraft.next || passwordDraft.next !== passwordDraft.confirm}
                        onClick={() => void savePassword()}
                      >
                        Update Password
                      </button>
                      {passwordStatus ? <small>{passwordStatus}</small> : null}
                    </div>
                    <div className="profile-menu-actions">
                      <button className="primary" type="button" onClick={saveProfile}>
                        Update Profile
                      </button>
                      <button className="secondary" type="button" onClick={() => setUpdatingProfile(false)}>
                        Back
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </header>
      <main className="main-panel">
        {children}
      </main>
    </div>
  );
}
