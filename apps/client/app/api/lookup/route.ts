import { NextResponse } from 'next/server';
import { LOOKUP_SOURCE, type LookupItem, type LookupResponse } from '../../../lib/lookup';

export const dynamic = 'force-dynamic';

const EMPTY: LookupResponse = { query: '', total: 0, suggestions: [], items: [] };

function absolute(url: string) {
    return /^https?:\/\//i.test(url) ? url : `${LOOKUP_SOURCE}${url.startsWith('/') ? '' : '/'}${url}`;
}

export async function GET(request: Request) {
    const q = (new URL(request.url).searchParams.get('q') ?? '').trim().slice(0, 80);
    if (!q) return NextResponse.json(EMPTY);

    const upstream = new URL('/api/glass-lookup', LOOKUP_SOURCE);
    upstream.searchParams.set('q', q);
    upstream.searchParams.set('limit', '50');

    try {
        const response = await fetch(upstream, {
            headers: { Accept: 'application/json' },
            // Cache ngắn để giảm tải cho oufeidun.vn; mã kính mới hiện sau tối đa 60 giây.
            next: { revalidate: 60 },
            signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) {
            return NextResponse.json({ error: 'Máy chủ tra cứu đang bận, vui lòng thử lại sau.' }, { status: 502 });
        }
        const data = (await response.json()) as LookupResponse;
        const items: LookupItem[] = (data.items ?? []).map((item) => ({ ...item, images: (item.images ?? []).map(absolute) }));
        return NextResponse.json(
            { query: q, total: data.total ?? items.length, suggestions: data.suggestions ?? [], items },
            { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
        );
    } catch {
        return NextResponse.json({ error: 'Không kết nối được máy chủ tra cứu, vui lòng thử lại sau.' }, { status: 502 });
    }
}
