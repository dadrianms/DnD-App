import { useEffect } from 'react';
import { supabase } from './supabase';

export function useEncounterRealtime(encounterId: string, onUpdate: (payload: any) => void) {
    useEffect(() => {
        const channel = supabase
            .channel(`encounter-${encounterId}`)
            .on(
                'postgres_changes',
                {
                    event: '*', // Listen to INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'encounter_combatants',
                    filter: `encounter_id=eq.${encounterId}`,
                },
                (payload) => {
                    console.log('Change received!', payload);
                    onUpdate(payload);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [encounterId, onUpdate]);
}

// Logic to sync local state would involve merging this payload with local 'combatants' state.
// For example:
/*
  const handleRealtimeUpdate = (payload) => {
      if (payload.eventType === 'UPDATE') {
          setCombatants(prev => prev.map(c => c.id === payload.new.id ? { ...c, ...payload.new } : c));
      }
      // Handle INSERT / DELETE...
  }
*/
