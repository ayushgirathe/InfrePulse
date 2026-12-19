import BrandMark from "../components/branding/BrandMark";
import TopologySchematic from "../components/auth/TopologySchematic";

export default function AuthLayout({
    children,
    mode = "login"
}) {
    return (
        <div className="min-h-screen flex flex-col
            bg-background">

            <header className="bg-navigation
                text-paper flex items-center
                justify-between px-5 md:px-8 py-3">

                <BrandMark dark />

                <span className="font-mono text-[10px]
                    tracking-wider text-[#b6c38f]
                    hidden sm:block">
                    OBSERVATORY / ACCESS
                </span>

            </header>

            <main className="flex-1 grid
                lg:grid-cols-[0.95fr_1.05fr]
                max-w-[1440px] w-full mx-auto">

                <section className="hidden lg:flex
                    flex-col justify-between
                    blueprint-grid border-r border-border
                    m-5 mr-0 p-7">

                    <div className="flex justify-between
                        items-center gap-4">

                        <span className="technical-label">
                            FIG. 01 / DEPENDENCY SCHEMATIC
                        </span>

                        <span className="technical-label">
                            IP–01
                        </span>

                    </div>

                    <div className="flex items-center
                        justify-center py-8">

                        <TopologySchematic />

                    </div>

                    <div className="border-t
                        border-border pt-5">

                        <p className="font-medium text-lg
                            tracking-tight">
                            Infrastructure monitoring
                            &amp; failure analysis.
                        </p>

                        <p className="technical-label mt-2">
                            Schematic / Not live telemetry
                        </p>

                    </div>

                </section>

                <section className="flex items-center
                    justify-center px-6 py-12
                    md:px-12 lg:px-16">

                    <div className="w-full max-w-[420px]">

                        <p className="technical-label mb-5">
                            {mode === "login"
                                ? "01 / Workspace access"
                                : "02 / Workspace registration"}
                        </p>

                        {children}

                    </div>

                </section>

            </main>

            <footer className="bg-[#d7dbcd]
                border-t border-border px-5 py-3
                flex flex-wrap justify-between gap-2">

                <span className="technical-label">
                    InfraPulse / Observatory
                </span>

                <span className="technical-label">
                    Workspace authentication
                </span>

            </footer>

        </div>
    );
}