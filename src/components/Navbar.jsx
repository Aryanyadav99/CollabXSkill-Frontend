import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { CircleUserRound, LayoutDashboard, LogOut, Menu, MessageSquareMore, UserCog } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getProfileByUserId } from "../api/userProfile";
import { toProperCase } from "../utils/formatDisplayName";
import AvatarImage from "./AvatarImage";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  const userId = user?.id || user?.userId;
  const displayName = toProperCase(profile?.name || user?.name || user?.username || user?.email) || "—";

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      if (!userId) {
        setProfile(null);
        return;
      }
      const data = await getProfileByUserId(userId);
      if (!cancelled) setProfile(data);
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    const onOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const onLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navClassName = ({ isActive }) =>
    `rounded-full px-4 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-[#6d28d9] text-white shadow-[0_10px_25px_rgba(109,40,217,0.18)]"
        : "border border-[#d6c9ff] bg-[#fbf8ff] text-slate-700 hover:bg-[#f2e8ff]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-[#f6f2ff]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        <NavLink to="/" className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#6d28d9] text-white shadow-[0_18px_50px_rgba(109,40,217,0.22)]">
            <LayoutDashboard className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-[0.62rem] uppercase tracking-[0.35em] text-slate-400">&nbsp;</p>
            <h1 className="brand-2d text-2xl font-extrabold">CollabXSkill</h1>
          </div>
        </NavLink>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/discover" className={navClassName}>
            Discover
          </NavLink>
          <NavLink to="/requests" className={navClassName}>
            Requests
          </NavLink>
          <NavLink to="/matches" className={navClassName}>
            Matches
          </NavLink>
          <NavLink to="/profile" className={navClassName}>
            Profile
          </NavLink>
        </nav>

        <div className="flex items-center gap-3" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="group flex items-center gap-3 rounded-full border border-[#e9e5fb] bg-[#fbf8ff] px-2 py-1.5 text-left shadow-[0_8px_24px_rgba(99,102,241,0.06)] transition hover:bg-[#f2e8ff]"
            aria-expanded={open}
            aria-label="Open profile menu"
          >
            <AvatarImage
              entity={profile || user}
              name={displayName}
              gender={profile?.gender || user?.gender}
              className="h-11 w-11 rounded-full border-2 border-[#6d28d9] object-cover shadow-[0_10px_25px_rgba(124,58,237,0.18)]"
              textClassName="text-sm font-bold text-white"
            />
            <span className="hidden pr-2 md:block">
              <span className="block text-[0.62rem] uppercase tracking-[0.3em] text-slate-400">Profile</span>
              <span className="block max-w-[160px] truncate text-sm font-semibold text-slate-900">{displayName}</span>
            </span>
            <Menu className="mr-2 h-4 w-4 text-slate-500 md:hidden" />
          </button>

          {open && (
            <div className="absolute right-4 top-[76px] w-[300px] rounded-[1.75rem] border border-[#e9e5fb] bg-[#fbf8ff] p-2 shadow-[0_30px_80px_rgba(109,40,217,0.12)] md:right-6">
              <div className="rounded-[1.25rem] border border-[#f0eaff] bg-[#f9f6ff] p-4">
                <div className="flex items-center gap-3">
                  <AvatarImage
                    entity={profile || user}
                    name={displayName}
                    gender={profile?.gender || user?.gender}
                    className="h-12 w-12 rounded-full border-2 border-[#6d28d9] object-cover"
                    textClassName="text-sm font-bold text-white"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{profile?.primaryDomain || user?.username || user?.email || ""}</p>
                  </div>
                </div>
              </div>

              <div className="mt-2 grid gap-1">
                <NavLink to="/profile" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[#f2e8ff]">
                  <CircleUserRound className="h-4 w-4 text-[#7c3aed]" />
                  View profile
                </NavLink>
                <NavLink to="/profile/setup" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[#f2e8ff]">
                  <UserCog className="h-4 w-4 text-[#7c3aed]" />
                  Profile setup
                </NavLink>
                <NavLink to="/requests" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[#f2e8ff]">
                  <MessageSquareMore className="h-4 w-4 text-[#7c3aed]" />
                  Requests
                </NavLink>
                <NavLink to="/matches" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[#f2e8ff]">
                  <MessageSquareMore className="h-4 w-4 text-[#7c3aed]" />
                  Matches
                </NavLink>
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
