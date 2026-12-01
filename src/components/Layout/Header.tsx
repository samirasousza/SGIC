import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProfileModal } from "../ProfileModal";
import { translateRole } from "../../utils/translateRole";
import { useUser } from "../../contexts/userContext";
import { useAppContext } from "../../contexts/appContext";
import type { UserRole } from "../../types/userRoleType";
import { Icon } from "../Icon";
import { GetUnreadNotificationsCount } from "../../services/notificationsService";
import { NotificationsPanel } from "../Notifications/NotificationsPanel";

interface HeaderProps {
  setMobileOpen: (open: boolean) => void;
}

function allowsAllCycles(role: UserRole | null) {
  return role === "ADVISOR" || role === "TECHNICAL_SUPPORT";
}

export function Header({ setMobileOpen }: HeaderProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navigate = useNavigate();
  const { user } = useUser();
  const { cycle, setCycle, cycles, selectedRole, setSelectedRole } =
    useAppContext();

  const availableViews = user?.roles ?? [];

  const refreshUnreadCount = useCallback(() => {
    GetUnreadNotificationsCount()
      .then((response) => setUnreadCount(response.unread ?? 0))
      .catch(() => setUnreadCount(0));
  }, []);

  function handleRoleChange(role: UserRole) {
    setSelectedRole(role);
    navigate("/");
  }

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  useEffect(() => {
    if (cycle === "all" && !allowsAllCycles(selectedRole) && cycles.length) {
      setCycle(cycles[0]);
    }
  }, [selectedRole, cycle, cycles, setCycle]);

  return (
    <>
      <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setMobileOpen(true)}
            className="cursor-pointer rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          >
            <Icon name="menu" size={22} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-slate-800 sm:text-base">
              Sistema de Gerenciamento de Iniciação Científica
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          {/* Visão do ciclo */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="cycle-select"
              className="whitespace-nowrap text-xs font-medium text-slate-500"
            >
              Visão do ciclo
            </label>

            <select
              id="cycle-select"
              value={cycle}
              onChange={(event) => setCycle(event.target.value)}
              className="cursor-pointer h-9 w-32 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              {cycles.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

              {allowsAllCycles(selectedRole) && (
                <option value="all">Todos os ciclos</option>
              )}
            </select>
          </div>

          {/* Separador */}
          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          {availableViews.length > 1 && (
            <div className="flex h-9 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-2">
              <span className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Visualização
              </span>

              <select
                value={selectedRole ?? ""}
                onChange={(event) =>
                  handleRoleChange(event.target.value as UserRole)
                }
                className="h-full max-w-40 cursor-pointer border-0 bg-transparent text-xs font-medium text-slate-700 outline-none focus:ring-0"
              >
                {availableViews.map((view) => (
                  <option key={view} value={view}>
                    {translateRole(view)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            aria-label={`Notificações${unreadCount > 0 ? `, ${unreadCount} não lidas` : ""}`}
            onClick={() => setNotificationsOpen(true)}
            className="relative cursor-pointer rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
          >
            <Icon name="bell" size={20} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-bold leading-none text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Abrir perfil"
            onClick={() => setProfileOpen(true)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Icon name="user" size={19} />
          </button>
        </div>
      </header>

      {notificationsOpen && (
        <NotificationsPanel
          close={() => setNotificationsOpen(false)}
          navigate={(path) => {
            setNotificationsOpen(false);
            navigate(path);
          }}
          onNotificationsChanged={refreshUnreadCount}
        />
      )}

      {profileOpen && <ProfileModal close={() => setProfileOpen(false)} />}
    </>
  );
}
