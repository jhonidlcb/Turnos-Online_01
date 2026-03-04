import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useWaitingRoomState() {
  return useQuery({
    queryKey: [api.state.get.path],
    queryFn: async () => {
      try {
        const res = await fetch(api.state.get.path, { 
          credentials: "include",
          headers: {
            'Accept': 'application/json',
            'Cache-Control': 'no-cache'
          }
        });
        if (!res.ok) throw new Error("Failed to fetch state");
        const json = await res.json();
        return api.state.get.responses[200].parse(json);
      } catch (e) {
        console.error("Polling error:", e);
        throw e;
      }
    },
    refetchInterval: 3000,
    retry: true,
    retryDelay: 3000,
  });
}
