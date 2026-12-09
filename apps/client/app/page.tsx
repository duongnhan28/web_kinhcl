'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { LookupItem, LookupResponse } from '../lib/lookup';
import { Header } from '../components/header';
import { Footer } from '../components/footer';
import { Search, Check, Box, X } from 'lucide-react';

// Helper: highlight phần text khớp với keyword
function HighlightText({ text, keyword }: { text: string; keyword: string }) {
    if (!keyword.trim()) return <>{text}</>;
    const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return (
        <>
            {parts.map((part, i) =>
                regex.test(part) ? (
                    <mark key={i} className="bg-transparent text-orange-600 font-bold not-italic">{part}</mark>
                ) : (
                    <span key={i}>{part}</span>
                )
            )}
        </>
    );
}

export default function HomePage() {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string } | null>(null);

    // Debounce search
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(search);
        }, 300);
        return () => clearTimeout(handler);
    }, [search]);

    useEffect(() => {
        if (!selectedImage) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setSelectedImage(null);
            }
        };

        const previousOverflow = document.body.style.overflow;
        window.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [selectedImage]);

    const keyword = debouncedSearch.trim();
    const { data, isLoading, isError } = useQuery<LookupResponse>({
        queryKey: ['glass-lookup', keyword],
        queryFn: async () => {
            const response = await fetch(`/api/lookup?q=${encodeURIComponent(keyword)}`);
            if (!response.ok) throw new Error('LOOKUP_FAILED');
            return response.json();
        },
        enabled: keyword.length > 0
    });

    const products: LookupItem[] = data?.items ?? [];

    return (
        <div className="min-h-screen bg-[#fafbfc] text-slate-900 font-sans flex flex-col">
            <Header />
            
            <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-8 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left Column: Ads Banner (Hidden on Mobile, spans 2 cols on Large) */}
                    <div className="hidden lg:block lg:col-span-3 space-y-6 sticky top-24">
                        <div className="rounded-3xl overflow-hidden shadow-md border border-slate-200 bg-white">
                            <img src="/banner.jpg" alt="Quảng cáo Oufeidun" className="w-full h-auto object-cover" />
                        </div>
                    </div>

                    {/* Center Column: Search & Results (Spans 12 cols on mobile, 6 cols on Large) */}
                    <div className="col-span-1 lg:col-span-6 flex flex-col items-center">
                        
                        <div className="text-center mb-10 w-full">
                            <h1 className="text-3xl md:text-4xl font-normal text-slate-900 mb-4 leading-tight">
                                Tra Cứu <span className="text-orange-600">Kính Cường Lực Con Ngựa Oufeidun</span>
                            </h1>
                            <p className="text-slate-500 max-w-lg mx-auto">
                                Nhập tên điện thoại của bạn (VD: RENO 2, iPhone 15...) để tìm chính xác mã kính cường lực dùng chung.
                            </p>
                        </div>

                        {/* Big Search Bar */}
                        <div className="relative w-full max-w-2xl mb-12">
                            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                <Search className="h-6 w-6 text-slate-400" />
                            </div>
                            <input 
                                type="text" 
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                }}
                                suppressHydrationWarning
                                placeholder="Nhập dòng máy của bạn (VD: RENO 2, A70)..." 
                                className="w-full rounded-full border border-slate-200 bg-white py-5 pl-16 pr-8 text-lg outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-50 shadow-md"
                            />
                        </div>

                        {/* Search Results */}
                        <div className="w-full max-w-2xl space-y-6">
                            {debouncedSearch.length === 0 ? (
                                <div className="w-full rounded-3xl overflow-hidden shadow-md border border-slate-200 bg-white">
                                    <img 
                                        src="/banner-search.jpg" 
                                        alt="Kính Cường Lực Con Ngựa Oufeidun" 
                                        className="w-full h-auto object-cover" 
                                    />
                                </div>
                            ) : isLoading ? (
                                <div className="space-y-4 animate-pulse">
                                    {[1, 2].map((i) => (
                                        <div key={i} className="rounded-3xl border border-slate-200 p-6 bg-white flex gap-6 h-40" />
                                    ))}
                                </div>
                            ) : isError ? (
                                <div className="text-center py-16 px-6 rounded-3xl border border-slate-200 bg-white shadow-sm">
                                    <p className="text-slate-600 font-medium">Không tải được dữ liệu tra cứu.</p>
                                    <p className="text-sm text-slate-500 mt-2">Vui lòng kiểm tra kết nối mạng và thử lại sau ít phút.</p>
                                </div>
                            ) : products.length === 0 ? (
                                <div className="text-center py-16 px-6 rounded-3xl border border-slate-200 bg-white shadow-sm">
                                    <p className="text-slate-600 font-medium">Không tìm thấy mã kính nào phù hợp với "{debouncedSearch}"</p>
                                    <p className="text-sm text-slate-500 mt-2">Vui lòng thử lại với tên dòng máy khác ngắn gọn hơn.</p>
                                </div>
                            ) : (
                                products.map((product) => (
                                    <div key={product.id} className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                        <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start">
                                            {/* Product Images */}
                                            <div className="w-full md:w-auto shrink-0 flex flex-col items-stretch md:items-center gap-2">
                                                <div className="flex items-stretch gap-3">
                                                    <div className="flex gap-3">
                                                    {product.images.length > 0 ? (
                                                        product.images.map((src, idx) => (
                                                            <button
                                                                key={src}
                                                                type="button"
                                                                onClick={() => setSelectedImage({ src, alt: `Bao bì ${idx + 1}` })}
                                                                aria-label={`Xem ảnh bao bì ${idx + 1}`}
                                                                className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 relative shadow-sm hover:scale-105 focus:outline-none focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-transform duration-200 cursor-zoom-in"
                                                            >
                                                                <img src={src} alt={`Bao bì ${idx + 1}`} loading="lazy" className="w-full h-full object-cover" />
                                                            </button>
                                                        ))
                                                    ) : (
                                                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                                                            <Box className="w-8 h-8" />
                                                        </div>
                                                    )}
                                                    </div>
                                                    {/* Mũi tên gợi ý kéo xuống (chỉ trên điện thoại, theo yêu cầu khách) */}
                                                    {product.compatibleModels.length > 0 && (
                                                        <div className="md:hidden flex-1 flex justify-center items-end pointer-events-none" aria-hidden="true">
                                                            <svg viewBox="0 0 40 96" className="arrow-nudge h-24 w-10 drop-shadow-[0_2px_3px_rgba(220,38,38,0.35)]">
                                                                <defs>
                                                                    <linearGradient id={`hint-arrow-${product.id}`} gradientUnits="userSpaceOnUse" x1="20" y1="4" x2="20" y2="72">
                                                                        <stop offset="0" stopColor="#f87171" stopOpacity="0.35" />
                                                                        <stop offset="1" stopColor="#dc2626" />
                                                                    </linearGradient>
                                                                </defs>
                                                                <path d="M20 4 V70" stroke={`url(#hint-arrow-${product.id})`} strokeWidth="4.5" strokeLinecap="round" fill="none" />
                                                                <path d="M7 64 Q20 70 33 64 L21.6 89.5 Q20 92.5 18.4 89.5 Z" fill="#dc2626" />
                                                            </svg>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center justify-between gap-3 mt-2 md:justify-center">
                                                    <span className="text-xs text-slate-500 italic md:text-center">* Hình ảnh hiển thị trên bao bì</span>
                                                    {product.compatibleModels.length > 0 && (
                                                        <span className="md:hidden shrink-0 max-w-[10.5rem] rounded-xl bg-slate-950 px-3.5 py-2 text-center text-[13px] font-semibold leading-snug text-white shadow-lg shadow-slate-900/25">
                                                            Vui lòng kéo xuống để thấy các dòng máy
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Compatible Models List (Moved up to replace Product Info) */}
                                            <div className="flex-1 min-w-0 w-full">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <Check className="w-5 h-5 text-emerald-500" />
                                                    <span className="text-base font-semibold text-slate-900">Dùng chung với {product.compatibleModels.length} dòng máy:</span>
                                                </div>
                                                <div className="flex flex-wrap gap-2.5">
                                                    {product.compatibleModels.map((modelName) => {
                                                        const isMatch = product.matchedModels.includes(modelName) || modelName.toLowerCase().includes(keyword.toLowerCase());
                                                        return (
                                                            <span
                                                                key={modelName}
                                                                className={`inline-flex items-center px-4 py-1.5 rounded-full border text-sm font-medium shadow-sm transition ${
                                                                    isMatch
                                                                        ? 'border-orange-400 bg-orange-50 text-orange-700 ring-1 ring-orange-300 scale-105'
                                                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                <HighlightText text={modelName} keyword={keyword} />
                                                            </span>
                                                        );
                                                    })}
                                                    {product.compatibleModels.length === 0 && (
                                                        <span className="text-sm text-slate-500 italic">Chưa có danh sách máy hỗ trợ</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right Column: Ads Banner (Hidden on Mobile, spans 2 cols on Large) */}
                    <div className="hidden lg:block lg:col-span-3 space-y-6 sticky top-24">
                        <div className="rounded-3xl overflow-hidden shadow-md border border-slate-200 bg-white">
                            <img src="/banner.jpg" alt="Quảng cáo Oufeidun" className="w-full h-auto object-cover" />
                        </div>
                    </div>

                </div>
            </main>

            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 md:p-8"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Xem ảnh bao bì"
                    onClick={() => setSelectedImage(null)}
                >
                    <button
                        type="button"
                        onClick={() => setSelectedImage(null)}
                        aria-label="Đóng ảnh"
                        className="absolute right-4 top-4 md:right-6 md:top-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-lg transition hover:bg-orange-50 focus:outline-none focus:ring-4 focus:ring-orange-200"
                    >
                        <X className="h-6 w-6" />
                    </button>
                    <div
                        className="inline-flex max-h-[88vh] max-w-[min(94vw,1100px)] rounded-2xl bg-slate-900/95 p-2 shadow-2xl ring-1 ring-white/10 md:p-3"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <img
                            src={selectedImage.src}
                            alt={selectedImage.alt}
                            className="max-h-[84vh] max-w-full rounded-xl object-contain"
                        />
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}
