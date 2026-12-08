// Dữ liệu tra cứu lấy từ DB MySQL của oufeidun.vn qua API công khai /api/glass-lookup.
// Thêm/sửa mã kính tại trang quản trị của oufeidun.vn; site này chỉ đọc.
export const LOOKUP_SOURCE = (process.env.OUFEIDUN_API_URL || 'https://oufeidun.vn').replace(/\/+$/, '');

export interface LookupItem {
    id: number;
    sku: string;
    name: string;
    glassTypes: string[];
    images: string[];
    matchedModels: string[];
    compatibleModels: string[];
}

export interface LookupResponse {
    query: string;
    total: number;
    suggestions: string[];
    items: LookupItem[];
}
