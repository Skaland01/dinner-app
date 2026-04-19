import { useCallback, useEffect, useState } from 'react';
import {
  createHousehold as createHouseholdApi,
  fetchHouseholdMembers,
  fetchMyHousehold,
  joinHousehold as joinHouseholdApi,
  leaveHousehold as leaveHouseholdApi,
} from '@/services/householdService';
import { useHouseholdStore } from '@/store';
import { useWeekPlanStore } from '@/store';

type UseHouseholdOptions = {
  autoLoad?: boolean;
};

export function useHousehold(options: UseHouseholdOptions = {}) {
  const { autoLoad = true } = options;

  const household = useHouseholdStore((s) => s.household);
  const members = useHouseholdStore((s) => s.members);
  const setHousehold = useHouseholdStore((s) => s.setHousehold);
  const setMembers = useHouseholdStore((s) => s.setMembers);
  const resetHouseholdStore = useHouseholdStore((s) => s.reset);
  const resetWeekPlanStore = useWeekPlanStore((s) => s.reset);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const h = await fetchMyHousehold();
      setHousehold(h);
      if (h) {
        const list = await fetchHouseholdMembers(h.id);
        setMembers(list);
      } else {
        setMembers([]);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Kunne ikke hente husstand.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [setHousehold, setMembers]);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }
    void refresh();
  }, [autoLoad, refresh]);

  const createHousehold = useCallback(
    async (name: string) => {
      setError(null);
      try {
        const h = await createHouseholdApi(name);
        setHousehold(h);
        const list = await fetchHouseholdMembers(h.id);
        setMembers(list);
        return h;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Kunne ikke opprette husstand.';
        setError(message);
        throw e;
      }
    },
    [setHousehold, setMembers]
  );

  const joinHousehold = useCallback(
    async (inviteCode: string) => {
      setError(null);
      try {
        const h = await joinHouseholdApi(inviteCode);
        setHousehold(h);
        const list = await fetchHouseholdMembers(h.id);
        setMembers(list);
        return h;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Kunne ikke bli med.';
        setError(message);
        throw e;
      }
    },
    [setHousehold, setMembers]
  );

  const leaveHousehold = useCallback(async () => {
    const hid = household?.id;
    if (!hid) {
      throw new Error('Du er ikke i en husstand.');
    }
    setError(null);
    try {
      await leaveHouseholdApi(hid);
      resetHouseholdStore();
      resetWeekPlanStore();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Kunne ikke forlate husstanden.';
      setError(message);
      throw e;
    }
  }, [household?.id, resetHouseholdStore, resetWeekPlanStore]);

  const clearError = useCallback(() => setError(null), []);

  return {
    household,
    members,
    loading,
    error,
    refresh,
    createHousehold,
    joinHousehold,
    leaveHousehold,
    clearError,
  };
}
