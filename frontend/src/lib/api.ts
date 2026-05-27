const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchLoadingStatus() {
  const res = await fetch(`${API_BASE}/api/loading-status`);
  return res.json();
}

export async function fetchSatellites(params: {
  search?: string;
  category?: string;
  limit?: number;
  offset?: number;
}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.limit) query.set("limit", String(params.limit));
  if (params.offset) query.set("offset", String(params.offset));
  const res = await fetch(`${API_BASE}/api/satellites?${query}`);
  return res.json();
}

export async function fetchSatelliteDetail(noradId: number) {
  const res = await fetch(`${API_BASE}/api/satellites/${noradId}`);
  return res.json();
}

export async function fetchSatelliteOrbit(noradId: number) {
  const res = await fetch(`${API_BASE}/api/satellites/${noradId}/positions`);
  return res.json();
}

export async function fetchSpaceWeather() {
  const res = await fetch(`${API_BASE}/api/weather`);
  return res.json();
}

export async function fetchOverheadPasses(lat: number, lon: number) {
  const res = await fetch(
    `${API_BASE}/api/passes/overhead?lat=${lat}&lon=${lon}`
  );
  return res.json();
}

export async function fetchNASAImages(query: string) {
  const res = await fetch(
    `${API_BASE}/api/nasa/images?q=${encodeURIComponent(query)}`
  );
  return res.json();
}

export function createPositionWebSocket(
  category: string,
  yearFilter: number,
  onMessage: (data: unknown) => void
): WebSocket {
  const wsBase = API_BASE.replace("http", "ws");
  const ws = new WebSocket(
    `${wsBase}/ws/positions?category=${category}&year_filter=${yearFilter}`
  );
  ws.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage(data);
    } catch {
      // ignore parse errors
    }
  };
  return ws;
}
