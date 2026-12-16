import { useEffect, useState } from "react";
import axios from "axios";
import { apiUrl } from "../config/api";

export function useGardens(authToken) {
  const [gardens, setGardens] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authToken) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function fetchGardens() {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axios.get(apiUrl("garden/all"), {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (cancelled) return;
        const list = Array.isArray(data) ? data : (data?.data ?? data?.gardens ?? []);
        setGardens(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!cancelled) setError(err.response?.data ?? err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchGardens();
    return () => { cancelled = true; };
  }, [authToken]);

  return { gardens, loading, error };
}
