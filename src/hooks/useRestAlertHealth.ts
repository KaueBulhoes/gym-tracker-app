import { useCallback, useEffect, useState } from 'react';
import { checkRestAlertHealth, openRestAlertSettings } from '../services/restAlertHealth';
import { dismissBatteryNotice } from '../services/restAlertNoticeStorage';
import {
  REST_ALERT_ISSUE_MESSAGES,
  shouldCheckRestAlertHealth,
  type RestAlertIssue,
} from '../utils/restAlertHealth';

// Workout (startedAt) whose notice was dismissed, adjusted or found healthy.
// In memory: notifications / channel / exact-alarm notices come back on the
// next workout. The battery notice, once closed with "X", is stored for good
// (restAlertNoticeStorage) because the optimization is on by default (B2).
let settledWorkoutKey: string | null = null;

interface RestAlertHealth {
  /** Notice text, or null when nothing should be shown. */
  message: string | null;
  /** Opens the right settings screen; checks again only on the next workout. */
  fix: () => void;
  /** Hides the notice for this workout (battery: for good). */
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
    settledWorkoutKey = workoutKey;
    setIssue(null);
  }, [issue, workoutKey]);

  const dismiss = useCallback(() => {
    if (issue === 'battery') {
      dismissBatteryNotice();
    }
    settledWorkoutKey = workoutKey;
    setIssue(null);
  }, [issue, workoutKey]);

  return {
    message: isRestActive && issue ? REST_ALERT_ISSUE_MESSAGES[issue] : null,
    fix,
    dismiss,
  };
};
