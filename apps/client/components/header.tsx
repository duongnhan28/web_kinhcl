import Link from 'next/link';

export function Header() {
    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-8 relative">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2">
                        <img src="/logo.jpg" alt="Oufeidun Logo" className="h-10 w-auto rounded-lg shadow-sm" />
                    </Link>
                </div>

                {/* Chữ Oufeidun ở chính giữa */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl md:text-3xl font-bold text-slate-900 font-sans">
                    Oufeidun
                </div>

                {/* Giữ chỗ cân bằng với logo bên trái */}
                <div className="h-11 w-11" aria-hidden="true" />
            </div>
        </header>
    );
}
