export type WinCounts = { X: number; O: number };

const API_KEY = import.meta.env.VITE_API_KEY || '';

function isWinCounts(val: unknown): val is WinCounts {
    if (!val || typeof val !== 'object') return false;
    const obj = val as Record<string, unknown>;
    return typeof obj.X === 'number' && typeof obj.O === 'number';
}

export async function getWinCounts(): Promise<WinCounts> {
    const res = await fetch('/api/win-counts', {
        headers: { 'x-api-key': API_KEY },
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`getWinCounts failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    const wc = data?.winCounts;
    if (!isWinCounts(wc)) throw new Error('Invalid winCounts shape');
    return wc;
}

export async function incrementWinCount(
    player: 'X' | 'O',
): Promise<WinCounts> {
    const res = await fetch('/api/win-counts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': API_KEY,
        },
        body: JSON.stringify({ player }),
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`incrementWinCount failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    const wc = data?.winCounts;
    if (!isWinCounts(wc)) throw new Error('Invalid winCounts shape');
    return wc;
}