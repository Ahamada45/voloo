import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Menu, X, LogOut, Bell } from "lucide-react";
import { MENU } from "@/constant/menu";
import Logo from "@/assets/logo.png";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const menu = MENU.filter((item) => item.roles.includes(user.role));

    return (
        <div className="min-h-screen lg:flex">
            {open && (
                <div
                    className="fixed inset-0 z-30 bg-dark/50 lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-white transition-transform lg:sticky lg:top-0
                    lg:h-screen lg:shrink-0 lg:self-start lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex h-16 items-center justify-between px-5 border-b border-border">
                    <img
                        src={Logo}
                        alt="Logo Voloo"
                        className="mb-3 h-12 w-34 object-contain sm:h-16 mt-3"
                    />
                    <button className="lg:hidden pointer" onClick={() => setOpen(false)}>
                        <X size={22} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
                    {menu.map(({ label, path, icon: Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={path === "/"}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 radius px-3 py-2.5 text-sm font-medium ${isActive ? "bg-light text-orange" : "text-secondary hover:bg-gray"
                                }`
                            }
                        >
                            <Icon size={20} />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <button
                    onClick={logout}
                    className="m-3 flex items-center gap-3 radius px-3 py-2.5 text-sm font-medium text-badge hover:bg-gray cursor-pointer">
                    <LogOut size={20} />
                    Déconnexion
                </button>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-white px-4 lg:px-8">
                    <button className="lg:hidden pointer" onClick={() => setOpen(true)}>
                        <Menu size={24} />
                    </button>
                    <h1 className="flex-1 text-lg font-semibold">Tableau de bord</h1>
                    <button className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gray hover:bg-border transition pointer">
                        <Bell size={20} className="icons" />
                        <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-badge ring-2 ring-white" />
                    </button>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray font-semibold text-secondary">
                        A
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}