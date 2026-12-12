import { ApiService } from '../../layout/service/api.service';

interface RequestOptions {
    method?: 'GET' | 'POST';
    body?: object;
    signal?: AbortSignal;
}

interface ApiResponse<T> {
    status: 'success';
    data: T;
    message?: string;
}

// Collaboration endpoints also return recoverable conflicts with a snapshot.
// They need the full JSON response, including application errors.
export async function apiJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
    if (!path.startsWith('/api/')) throw new Error('接口路径无效');
    const { body, signal, method = body === undefined ? 'GET' : 'POST' } = options;
    const headers = new Headers({ Cookies: document.cookie });
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    const response = await fetch(ApiService.getApiUrl() + path, {
        method, headers, signal, body: JSON.stringify(body), cache: 'no-store', redirect: 'error'
    });
    const result = await response.json().catch((error: unknown) => {
        if (signal?.aborted) throw error;
        throw new Error('服务器响应异常，请稍后重试');
    });
    if (!response.ok) throw new Error(result?.message || '请求失败，请稍后重试');
    return result;
}

export async function apiRequest<T = unknown>(path: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    const result = await apiJson<ApiResponse<T> | { status: 'failed'; message?: string }>(path, options);
    if (result?.status !== 'success') throw new Error(result?.message || '请求失败，请稍后重试');
    return result;
}
