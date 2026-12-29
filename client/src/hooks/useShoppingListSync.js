import { useEffect, useEffectEvent, useRef } from "react";
import { subscribeToShoppingListEvents } from "../services/shoppingListEvents";
import { getListById } from "../services/shoppingListService";

export default function useShoppingListSync({ householdId, listId, token, onRefresh, onUnavailable }) {
  const writes = useRef({ pending: 0, version: 0, flush: null });
  const applySnapshot = useEffectEvent(onRefresh);
  const markUnavailable = useEffectEvent(onUnavailable);

  useEffect(() => {
    if (!householdId || !listId || !token) return;

    const controller = new AbortController();
    const { signal } = controller;
    const mutations = writes.current;
    let needsRefresh = false;
    let refreshing = false;

    async function flush() {
      if (signal.aborted || !needsRefresh || refreshing || mutations.pending) return;

      needsRefresh = false;
      refreshing = true;
      const version = mutations.version;

      try {
        const list = await getListById(listId, token, signal);
        if (!signal.aborted && version === mutations.version) {
          applySnapshot(list);
        }
      } catch (error) {
        if (!signal.aborted && [401, 403, 404].includes(error.status)) markUnavailable();
      } finally {
        refreshing = false;
        if (version !== mutations.version) needsRefresh = true;
        void flush();
      }
    }

    mutations.flush = flush;
    const unsubscribe = subscribeToShoppingListEvents({
      householdId,
      token,
      onChange(changedListId) {
        if (changedListId !== null && changedListId !== listId) return;
        needsRefresh = true;
        void flush();
      },
      onAccessLost() {
        controller.abort();
        markUnavailable();
      },
    });

    return () => {
      controller.abort();
      unsubscribe();
      mutations.flush = null;
    };
  }, [householdId, listId, token]);

  return async function runListMutation(mutate) {
    const mutations = writes.current;
    mutations.pending++;
    mutations.version++;
    try {
      return await mutate();
    } finally {
      mutations.pending--;
      if (!mutations.pending) void mutations.flush?.();
    }
  };
}
