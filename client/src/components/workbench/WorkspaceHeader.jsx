import { LogOut, UserRound } from "lucide-react";

import BrandMark from "../branding/BrandMark";
import { useAuth } from "../../hooks/useAuth";

export default function WorkspaceHeader() {
    const { user, logout } = useAuth();

    return (
        <header className="workspace-header">

            <div className="flex items-center gap-5">

                <BrandMark dark size={30} />

                <div className="h-5 w-px bg-white/15" />

                <span className="font-mono text-[10px]
                    tracking-wider text-[#b6c38f]
                    hidden sm:block">
                    OBSERVATORY
                </span>

            </div>

            <div className="flex items-center gap-5">

                <div className="hidden sm:flex
                    items-center gap-2 text-sm
                    text-[#d7dbcd]">

                    <UserRound size={15} />

                    <span>{user?.name}</span>

                </div>

                <button
                    type="button"
                    onClick={logout}
                    title="Sign out"
                    aria-label="Sign out"
                    className="flex items-center gap-2
                    text-sm text-paper
                    hover:text-[#b6c38f]"
                >
                    <LogOut size={16} />

                    <span className="hidden sm:inline">
                        Sign out
                    </span>

                </button>

            </div>

        </header>
    );
}