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
  onNavigate: (path: string) => void;
  onSwitchUser: (userId: string) => void;
  onUpdateProfile: (updates: Partial<StaffProfile>) => void;
  onChangePassword: (password: string) => void;
  children: ReactNode;
}

export function AppShell({
  path,
  currentUser,
  currentProfile,
  users,
  unreadCount,
  onNavigate,
  onSwitchUser,
  onUpdateProfile,
  onChangePassword,
  children
}: AppShellProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const [loginDraft, setLoginDraft] = useState({ username: currentUser.username, password: "" });
  const [loginError, setLoginError] = useState("");
  const [profileDraft, setProfileDraft] = useState({
    displayName: currentProfile?.displayName ?? currentUser.displayName,
    email: currentProfile?.email ?? "",
    phone: currentProfile?.phone ?? "",
    notes: currentProfile?.notes ?? ""
  });
  const [passwordDraft, setPasswordDraft] = useState({ next: "", confirm: "" });

  useEffect(() => {
    setProfileDraft({
      displayName: currentProfile?.displayName ?? currentUser.displayName,
      email: currentProfile?.email ?? "",
      phone: currentProfile?.phone ?? "",
      notes: currentProfile?.notes ?? ""
    });
    setLoginDraft((draft) => ({ ...draft, username: currentUser.username }));
  }, [currentProfile, currentUser.displayName, currentUser.username]);

  const initials = (currentProfile?.displayName ?? currentUser.displayName)
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

  function savePassword() {
    if (!passwordDraft.next || passwordDraft.next !== passwordDraft.confirm) return;
    onChangePassword(passwordDraft.next);
    setPasswordDraft({ next: "", confirm: "" });
  }

  function logout() {
    setProfileOpen(false);
    setUpdatingProfile(false);
    setLoggedOut(true);
    setLoginDraft({ username: currentUser.username, password: "" });
  }

  function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const matchingUser = loginEnabledUsers.find(
      (user) => user.username.toLowerCase() === loginDraft.username.trim().toLowerCase()
    );
    if (!matchingUser) {
      setLoginError("No active login found for that username.");
      return;
    }
    onSwitchUser(matchingUser.id);
    setLoggedOut(false);
    setLoginError("");
    onNavigate("/");
  }

  if (loggedOut) {
    return (
      <div className="login-screen">
        <form className="login-card" onSubmit={login}>
          <span className="brand-mark" aria-hidden="true">P</span>
          <h1>Planuf Productions</h1>
          <p>Log in to continue to the production planning workspace.</p>
          <label>
            Username
            <input
              value={loginDraft.username}
              onChange={(event) => setLoginDraft({ ...loginDraft, username: event.target.value })}
              list="planuf-login-users"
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
            />
          </label>
          {loginError ? <span className="form-error">{loginError}</span> : null}
          <button className="primary" type="submit">Log In</button>
          <small>Prototype login: user accounts are checked here; password validation can be wired to Firebase Auth later.</small>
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
                {isMessages && unreadCount > 0 ? <strong className="nav-unread-dot">{unreadCount}</strong> : null}
              </button>
            );
          })}
        </nav>
        <div className="header-actions">
          <button
            className={`header-message-status ${unreadCount > 0 ? "has-unread" : "empty"}`}
            type="button"
            aria-label={unreadCount > 0 ? `${unreadCount} unread messages` : "No unread messages"}
            onClick={() => onNavigate("/messages")}
          >
            {unreadCount > 0 ? unreadCount : ""}
          </button>
          <div className="profile-menu-wrap">
            <button className="profile-button" type="button" onClick={() => setProfileOpen((open) => !open)}>
              <span className="profile-avatar">{initials}</span>
              <span>{currentProfile?.displayName ?? currentUser.displayName}</span>
            </button>
            {profileOpen ? (
              <div className="profile-popover">
                {!updatingProfile ? (
                  <>
                    <div className="profile-popover-header">
                      <div>
                        <strong>{currentProfile?.displayName ?? currentUser.displayName}</strong>
                        <span>{currentUser.role}</span>
                      </div>
                    </div>
                    <div className="profile-readonly-details">
                      <span><strong>Username</strong>{currentUser.username}</span>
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
                      <div>
                        <strong>Update Profile</strong>
                        <span>Edit your own contact details and password.</span>
                      </div>
                    </div>
                    <label>
                      Nickname / profile name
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
                      />
                      <input
                        type="password"
                        placeholder="Confirm password"
                        value={passwordDraft.confirm}
                        onChange={(event) => setPasswordDraft({ ...passwordDraft, confirm: event.target.value })}
                      />
                      <button
                        className="secondary"
                        type="button"
                        disabled={!passwordDraft.next || passwordDraft.next !== passwordDraft.confirm}
                        onClick={savePassword}
                      >
                        Update Password
                      </button>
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
