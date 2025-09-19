import { useEffect, useState } from "react";
import { api } from "../api/client";

export function useMe() {
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => {
    try { const { data } = await api.get("/users/me"); setMe(data); } finally { setLoading(false); }
  })(); }, []);
  return { me, loading };
}
