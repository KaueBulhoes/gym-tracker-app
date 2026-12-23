import { useCallback, useEffect, useState } from 'react';
import { checkRestAlertHealth, openRestAlertSettings } from '../services/restAlertHealth';
import {
  REST_ALERT_ISSUE_MESSAGES,
  shouldCheckRestAlertHealth,
  type RestAlertIssue,
} from '../utils/restAlertHealth';

// Workout (startedAt) whose notice was dismissed or found healthy. In memory:
// the notice comes back on the next workout, not for good (B2).
let settledWorkoutKey: string | null = null;

interface RestAlertHealth {
  /** Notice text, or null when nothing should be shown. */
  message: string | null;
  /** Opens the right settings screen; checks again on the next rest. */
  fix: () => void;
  /** Hides the notice for the rest of this workout. */
  dismiss: () => void;
}

/**
 * On the first rest of each workout, checks whether the rest alert can
 * vibrate with the phone locked and exposes a short, non-blocking notice.
 */
export const useRestAlertHealth = (
  isRestActive: boolean,
  workoutKey: string | null,
): RestAlertHealth => {
  const [issue, setIssue] = useState<RestAlertIssue | null>(null);

  useEffect(() => {
    if (!shouldCheckRestAlertHealth(isRestActive, workoutKey, settledWorkoutKey)) {
      return;
    }
    let cancelled = false;
    checkRestAlertHealth().then(found => {
      if (cancelled) {
        return;
      }
      if (found === null) {
        settledWorkoutKey = workoutKey;
      }
      setIssue(found);
    });
    return () => {
      cancelled = true;
    };
  }, [isRestActive, workoutKey]);

  const fix = useCallback(() => {
    if (issue) {
      openRestAlertSettings(issue);
    }
    setIssue(null);
  }, [issue]);

  const dismiss = useCallback(() => {
    settledWorkoutKey = workoutKey;
    setIssue(null);
  }, [workoutKey]);

  return {
    message: isRestActive && issue ? REST_ALERT_ISSUE_MESSAGES[issue] : null,
    fix,
    dismiss,
  };
};
