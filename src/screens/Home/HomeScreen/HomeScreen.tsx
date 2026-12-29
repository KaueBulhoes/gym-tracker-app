import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { LayoutAnimation, Modal, Platform, StatusBar, TextInput, UIManager } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import Button from '../../../components/Button';
import Card from '../../../components/Card';
import Loader from '../../../components/Loader';
import ProgressBar from '../../../components/ProgressBar';
import { spacing } from '../../../constants';
import ActiveWorkoutConflictModal from '../components/ActiveWorkoutConflictModal';
import CheckInCalendar from '../components/CheckInCalendar';
import MonthlyTotalCard from '../components/MonthlyTotalCard';
import { countSessionsInMonth } from '../../../utils/checkInCalendar';
import {
  Container,
  ContentArea,
  GoalCount,
  GoalHeader,
  GoalMotivation,
  GoalTitle,
  GoalTitleRow,
  Header,
  HeaderContent,
  MetricCard,
  MetricLabel,
  MetricValueLarge,
  MetricsRow,
  NextBadge,
  NextBadgeText,
  ProfileButton,
  ProgressBarWrapper,
  ScrollContent,
  SectionTitle,
  UserName,
  WelcomeText,
  WorkoutAccordion,
  WorkoutAccordionBody,
  WorkoutAccordionHeader,
  WorkoutAccordionInfo,
  WorkoutAccordionLeft,
  WorkoutAccordionRight,
  WorkoutAccordionDescription,
  WorkoutAccordionSubtitle,
  WorkoutAccordionTitle,
  ConjugatedHookBottom,
  ConjugatedHookTop,
  ConjugatedRail,
  ConjugatedSpacer,
  WorkoutDetail,
  WorkoutDetailColumns,
  WorkoutDetailName,
  WorkoutDetailRow,
  WorkoutDetailScheme,
  WorkoutDetailText,
  WorkoutPlayButton,
  WorkoutList,
  ProfileMenuOverlay,
  ProfileMenuCard,
  ProfileMenuItem,
  ProfileMenuItemText,
  ProfileMenuDivider,
  type DayTone,
} from './HomeScreen.styles';
import { useHomeStats, type HomeStatKey } from '../../../hooks/useHomeStats';
import { useAuthStore } from '../../../stores/authStore';
import { useProfileStore } from '../../../stores/profileStore';
import { useThemeStore } from '../../../stores/themeStore';
import { useWorkoutStore } from '../../../stores/workoutStore';
import type { AppStackParamList } from '../../../navigation/types';
import RunningWorkoutBadge from '../components/RunningWorkoutBadge';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type ProfileMenuRoute = 'Settings' | 'WorkoutPlans' | 'Statistics' | 'Exercises';

/** Profile menu entries (the footer was removed on 2026-12-29). */
const PROFILE_MENU_LINKS: { route: ProfileMenuRoute; label: string; icon: string }[] = [
  { route: 'Settings', label: 'Configurações', icon: 'cog-outline' },
  { route: 'WorkoutPlans', label: 'Fichas', icon: 'clipboard-text-outline' },
  { route: 'Statistics', label: 'Estatísticas', icon: 'chart-line' },
  { route: 'Exercises', label: 'Exercícios', icon: 'dumbbell' },
];

const getWeekStart = (): string => {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diff);
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString();
};

const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { signOut } = useAuthStore();
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const plans = useWorkoutStore(state => state.plans);
  const lastCompleted = useWorkoutStore(state => state.lastCompleted);
  const activeWorkout = useWorkoutStore(state => state.activeWorkout);
  const cancelActiveWorkout = useWorkoutStore(state => state.cancelActiveWorkout);
  const profile = useProfileStore(state => state.profile);
  const sessions = useWorkoutStore(state => state.sessions);
  const isThemeLoaded = useThemeStore(state => state.isLoaded);
  const loadTheme = useThemeStore(state => state.loadTheme);

  const weeklyTarget = profile?.weeklyGoal ?? 5;
  const weekStart = getWeekStart();
  const weeklyRaw = sessions.filter(
    s => s.finishedAt >= weekStart,
  ).length;
  const weeklyCompleted = Math.min(weeklyRaw, weeklyTarget);
  const remaining = weeklyTarget - weeklyCompleted;

  // Local-timezone month, same rule as the check-in calendar.
  const today = new Date();
  const monthlyTotal = countSessionsInMonth(sessions, today.getFullYear(), today.getMonth());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const toggleCalendar = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsCalendarOpen(prev => !prev);
  };

  const homeStatKeys = useHomeStats(state => state.selected);
  const loadHomeStats = useHomeStats(state => state.load);
  const homeStatsLoaded = useHomeStats(state => state.loaded);

  React.useEffect(() => {
    if (!homeStatsLoaded) { loadHomeStats(); }
  }, [homeStatsLoaded, loadHomeStats]);

  React.useEffect(() => {
    if (!isThemeLoaded) {
      loadTheme();
    }
  }, [isThemeLoaded, loadTheme]);

  const formatDuration = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) { return `${h}h ${m}min`; }
    return `${m}min`;
  };

  const getStatValue = (key: HomeStatKey): { label: string; value: string } => {
    const yearStart = new Date();
    yearStart.setMonth(0, 1);
    yearStart.setHours(0, 0, 0, 0);

    const totalSeconds = sessions.reduce((sum, s) => sum + s.durationSeconds, 0);

    switch (key) {
      case 'lastWorkout':
        return { label: 'Último treino', value: lastCompleted ? lastCompleted.dayName : '-' };
      case 'monthlyTotal':
        return { label: 'Treinos no mês', value: String(monthlyTotal) };
      case 'yearlyTotal':
        return { label: 'Treinos no ano', value: String(sessions.filter(s => s.finishedAt >= yearStart.toISOString()).length) };
      case 'totalSessions':
        return { label: 'Total de treinos', value: String(sessions.length) };
      case 'totalTime':
        return { label: 'Tempo total', value: formatDuration(totalSeconds) };
      case 'streak': {
        let streak = 0;
        const check = new Date();
        while (true) {
          const ws = getWeekStart();
          const we = new Date(ws);
          we.setDate(we.getDate() + 7);
          const count = sessions.filter(s => s.finishedAt >= ws && s.finishedAt < we.toISOString()).length;
          if (count >= weeklyTarget) { streak++; check.setDate(check.getDate() - 7); } else { break; }
        }
        return { label: 'Sequência', value: `${streak} sem.` };
      }
      case 'avgPerWeek': {
        let avg = 0;
        if (sessions.length > 0) {
          const first = new Date(sessions[sessions.length - 1].finishedAt);
          const weeks = Math.max(1, Math.ceil((Date.now() - first.getTime()) / (7 * 24 * 60 * 60 * 1000)));
          avg = Math.round((sessions.length / weeks) * 10) / 10;
        }
        return { label: 'Média/semana', value: String(avg) };
      }
      case 'avgDuration':
        return { label: 'Duração média', value: formatDuration(sessions.length > 0 ? Math.round(totalSeconds / sessions.length) : 0) };
      case 'longestSession':
        return { label: 'Mais longo', value: formatDuration(sessions.length > 0 ? Math.max(...sessions.map(s => s.durationSeconds)) : 0) };
      case 'shortestSession':
        return { label: 'Mais curto', value: formatDuration(sessions.length > 0 ? Math.min(...sessions.map(s => s.durationSeconds)) : 0) };
      default:
        return { label: '', value: '-' };
    }
  };

  const [expandedWorkout, setExpandedWorkout] = useState<string | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const activePlan = plans.find(p => p.isActive) ?? null;
  const hasPlan = activePlan !== null;

  const allDays = activePlan
    ? activePlan.days.map(day => ({ ...day, planId: activePlan.id }))
    : [];

  const isExpired = activePlan?.expiresAt
    && new Date(activePlan.expiresAt) <= new Date()
    && !activePlan.expiryDismissed;

  const renewPlan = useWorkoutStore(state => state.renewPlan);
  const dismissExpiry = useWorkoutStore(state => state.dismissExpiry);
  const isPlansLoaded = useWorkoutStore(state => state.isPlansLoaded);
  const [expiryAction, setExpiryAction] = useState<'renew' | 'dismiss' | null>(null);
  const [showExpiryModal, setShowExpiryModal] = useState(false);
  const [renewDays, setRenewDays] = useState('');

  const nextDay = (() => {
    if (!lastCompleted || allDays.length === 0) {
      return allDays[0] ?? null;
    }
    const currentIndex = allDays.findIndex(
      d => d.planId === lastCompleted.planId && d.name === lastCompleted.dayName,
    );
    if (currentIndex === -1) {
      return allDays[0];
    }
    return allDays[(currentIndex + 1) % allDays.length];
  })();

  const toggleWorkout = (key: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedWorkout(prev => (prev === key ? null : key));
  };

  const openWorkout = (fallbackPlanId: string, fallbackDayName: string) => {
    if (activeWorkout) {
      navigation.navigate('ActiveWorkout', {
        planId: activeWorkout.planId,
        dayName: activeWorkout.dayName,
      });
      return;
    }

    navigation.navigate('ActiveWorkout', {
      planId: fallbackPlanId,
      dayName: fallbackDayName,
    });
  };

  const [conflictDay, setConflictDay] = useState<{ planId: string; dayName: string } | null>(null);

  const isActiveDay = (planId: string, dayName: string) =>
    activeWorkout?.planId === planId && activeWorkout?.dayName === dayName;

  const handleAccordionStart = (planId: string, dayName: string) => {
    if (activeWorkout && !isActiveDay(planId, dayName)) {
      setConflictDay({ planId, dayName });
      return;
    }
    openWorkout(planId, dayName);
  };

  const handleConflictResume = () => {
    setConflictDay(null);
    if (activeWorkout) {
      openWorkout(activeWorkout.planId, activeWorkout.dayName);
    }
  };

  const handleConflictRestart = () => {
    const target = conflictDay;
    setConflictDay(null);
    if (!target) {
      return;
    }
    cancelActiveWorkout();
    navigation.navigate('ActiveWorkout', target);
  };

  return (
    <Container>
      <StatusBar barStyle="light-content" backgroundColor={colors.secondaryDark} />
      <Header $topInset={insets.top}>
        <HeaderContent>
          <WelcomeText>Bem-vindo de volta,</WelcomeText>
          <UserName>{profile?.firstName ?? 'Atleta'}!</UserName>
        </HeaderContent>
        <ProfileButton
          onPress={() => setShowProfileMenu(true)}
          accessibilityLabel="Menu do perfil"
        >
          <MaterialCommunityIcons
            name="account-outline"
            size={28}
            color={colors.onSecondary}
          />
        </ProfileButton>
      </Header>

      <ScrollContent showsVerticalScrollIndicator={false}>
        <ContentArea $bottomInset={insets.bottom}>
          <Card variant="purple">
            <GoalHeader>
              <GoalTitleRow>
                <MaterialCommunityIcons
                  name="target"
                  size={spacing.iconSize.md}
                  color={colors.onSecondary}
                />
                <GoalTitle>Meta Semanal</GoalTitle>
              </GoalTitleRow>
              <GoalCount>
                {weeklyCompleted}/{weeklyTarget}
              </GoalCount>
            </GoalHeader>
            <ProgressBarWrapper>
              <ProgressBar
                current={weeklyCompleted}
                total={weeklyTarget}
              />
            </ProgressBarWrapper>
            <GoalMotivation>
              {remaining > 0
                ? `Falta${remaining > 1 ? 'm' : ''} apenas ${remaining} treino${remaining > 1 ? 's' : ''} para bater sua meta!`
                : 'Parabéns! Você bateu sua meta semanal!'}
            </GoalMotivation>
          </Card>

          {homeStatKeys.length > 0 && (
            <MetricsRow>
              {homeStatKeys.map(key => {
                const stat = getStatValue(key);
                if (key === 'monthlyTotal') {
                  return (
                    <MonthlyTotalCard key={key} label={stat.label} value={stat.value} expanded={isCalendarOpen} onPress={toggleCalendar} />
                  );
                }
                return (
                  <MetricCard key={key}>
                    <MetricLabel>{stat.label}</MetricLabel>
                    <MetricValueLarge>{stat.value}</MetricValueLarge>
                  </MetricCard>
                );
              })}
            </MetricsRow>
          )}
          {isCalendarOpen && homeStatKeys.includes('monthlyTotal') && <CheckInCalendar sessions={sessions} />}

          {!isPlansLoaded && !hasPlan && <Loader text="Carregando seus treinos..." />}

          {hasPlan && (
            <>
              <SectionTitle>
                Meus Treinos
                {isExpired && (
                  <>
                    {'  '}
                    <MaterialCommunityIcons
                      name="alert"
                      size={18}
                      color={colors.primary}
                      onPress={() => setShowExpiryModal(true)}
                    />
                  </>
                )}
              </SectionTitle>
              {isExpired && (
                <WorkoutDetailText
                  style={{ color: colors.primary, marginBottom: spacing.sm, marginLeft: spacing.screenHorizontal }}
                  onPress={() => setShowExpiryModal(true)}
                >
                  Sua ficha venceu
                </WorkoutDetailText>
              )}
              <WorkoutList>
                {allDays.map(day => {
                  const key = `${day.planId}-${day.name}`;
                  const isRunning = isActiveDay(day.planId, day.name);
                  const isNext = !isRunning && nextDay?.planId === day.planId && nextDay?.name === day.name;
                  let tone: DayTone = 'default';
                  if (isRunning) {
                    tone = 'running';
                  } else if (isNext) {
                    tone = 'next';
                  }
                  const toneIconColor = { default: colors.secondary, next: colors.primary, running: colors.success }[tone];
                  const isExpanded = expandedWorkout === key;
                  const exerciseCount = day.exercises.length;

                  return (
                    <WorkoutAccordion
                      key={key}
                      $tone={tone}
                      onPress={() => toggleWorkout(key)}
                      accessibilityLabel={day.name}
                    >
                      <WorkoutAccordionHeader>
                        <WorkoutAccordionLeft>
                          <WorkoutPlayButton
                            $tone={tone}
                            onPress={() => handleAccordionStart(day.planId, day.name)}
                            hitSlop={4}
                            accessibilityRole="button"
                            accessibilityLabel={isRunning ? `Retomar ${day.name}` : `Começar ${day.name}`}
                          >
                            {/* In progress: an arrow back into the workout, not "play". */}
                            <MaterialCommunityIcons
                              name={isRunning ? 'arrow-right' : 'play'}
                              size={isRunning ? 24 : 26}
                              color={toneIconColor}
                            />
                          </WorkoutPlayButton>
                          <WorkoutAccordionInfo>
                            <WorkoutAccordionTitle $tone={tone}>
                              {day.name}
                            </WorkoutAccordionTitle>
                            {day.description ? (
                              <WorkoutAccordionDescription>{day.description}</WorkoutAccordionDescription>
                            ) : null}
                            <WorkoutAccordionSubtitle>
                              {exerciseCount} {exerciseCount === 1 ? 'exercício' : 'exercícios'}
                            </WorkoutAccordionSubtitle>
                          </WorkoutAccordionInfo>
                        </WorkoutAccordionLeft>
                        <WorkoutAccordionRight>
                          {isRunning && <RunningWorkoutBadge />}
                          {isNext && <NextBadge><NextBadgeText>Próximo</NextBadgeText></NextBadge>}
                          <MaterialCommunityIcons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={spacing.iconSize.md}
                            color={colors.neutral400}
                          />
                        </WorkoutAccordionRight>
                      </WorkoutAccordionHeader>

                      {isExpanded && (
                        <WorkoutAccordionBody>
                          {day.exercises.map((exercise, exIdx) => {
                            const schemeLabel = exercise.fixedReps
                              ? `${exercise.sets} x ${exercise.reps}`
                              : (exercise.repSchemes ?? []).map(s => `${s.sets} x ${s.reps}`).join(' + ');
                            const isConjugatedFirst = Boolean(exercise.conjugatedId);
                            const isConjugatedSecond =
                              exIdx > 0 && day.exercises[exIdx - 1]?.conjugatedId === exercise.id;
                            return (
                              <WorkoutDetailRow key={exercise.id}>
                                <ConjugatedRail>
                                  {isConjugatedFirst ? (
                                    <>
                                      <ConjugatedSpacer />
                                      <ConjugatedHookTop />
                                    </>
                                  ) : null}
                                  {isConjugatedSecond ? (
                                    <>
                                      <ConjugatedHookBottom />
                                      <ConjugatedSpacer />
                                    </>
                                  ) : null}
                                </ConjugatedRail>
                                <WorkoutDetail>
                                  <MaterialCommunityIcons
                                    name="dumbbell"
                                    size={16}
                                    color={colors.textSecondary}
                                  />
                                  <WorkoutDetailColumns>
                                    <WorkoutDetailName numberOfLines={1}>
                                      {exercise.name}
                                    </WorkoutDetailName>
                                    <WorkoutDetailScheme>Séries: {schemeLabel}</WorkoutDetailScheme>
                                  </WorkoutDetailColumns>
                                </WorkoutDetail>
                              </WorkoutDetailRow>
                            );
                          })}
                        </WorkoutAccordionBody>
                      )}
                    </WorkoutAccordion>
                  );
                })}
              </WorkoutList>
            </>
          )}
        </ContentArea>
      </ScrollContent>

      <Modal
        visible={showExpiryModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowExpiryModal(false)}
      >
        <ProfileMenuOverlay onPress={() => setShowExpiryModal(false)}>
          <ProfileMenuCard>
            <SectionTitle style={{ marginBottom: spacing.md }}>Sua ficha venceu</SectionTitle>
            <MetricLabel style={{ marginBottom: spacing.sm }}>Renovar por quantos dias?</MetricLabel>
            <TextInput
              value={renewDays}
              onChangeText={t => setRenewDays(t.replace(/[^0-9]/g, ''))}
              placeholder="Ex: 30"
              placeholderTextColor={colors.neutral500}
              keyboardType="number-pad"
              maxLength={3}
              style={{
                backgroundColor: colors.backgroundElevated,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.neutral600,
                color: colors.text,
                fontSize: 16,
                paddingHorizontal: 12,
                paddingVertical: 8,
                marginBottom: spacing.md,
              }}
            />
            <Button
              title="Renovar ficha"
              onPress={async () => {
                if (renewDays && activePlan && !expiryAction) {
                  setExpiryAction('renew');
                  await renewPlan(activePlan.id, Number(renewDays));
                  setExpiryAction(null);
                  setRenewDays('');
                  setShowExpiryModal(false);
                }
              }}
              disabled={!renewDays || expiryAction !== null}
              isLoading={expiryAction === 'renew'}
              style={{ marginBottom: spacing.sm }}
            />
            <Button
              title="Dispensar aviso"
              onPress={async () => {
                if (activePlan && !expiryAction) {
                  setExpiryAction('dismiss');
                  await dismissExpiry(activePlan.id);
                  setExpiryAction(null);
                  setShowExpiryModal(false);
                }
              }}
              disabled={expiryAction !== null}
              isLoading={expiryAction === 'dismiss'}
              style={{ marginBottom: spacing.sm, backgroundColor: colors.neutral600 }}
            />
          </ProfileMenuCard>
        </ProfileMenuOverlay>
      </Modal>

      <Modal
        visible={showProfileMenu}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowProfileMenu(false)}
      >
        <ProfileMenuOverlay onPress={() => setShowProfileMenu(false)}>
          <ProfileMenuCard>
            {PROFILE_MENU_LINKS.map(link => (
              <React.Fragment key={link.route}>
                <ProfileMenuItem
                  onPress={() => {
                    setShowProfileMenu(false);
                    navigation.navigate(link.route);
                  }}
                  accessibilityLabel={link.label}
                >
                  <MaterialCommunityIcons name={link.icon} size={20} color={colors.text} />
                  <ProfileMenuItemText>{link.label}</ProfileMenuItemText>
                </ProfileMenuItem>
                <ProfileMenuDivider />
              </React.Fragment>
            ))}
            <ProfileMenuItem
              onPress={() => {
                setShowProfileMenu(false);
                signOut();
              }}
              accessibilityLabel="Sair"
            >
              <MaterialCommunityIcons name="logout" size={20} color={colors.error} />
              <ProfileMenuItemText $danger>Sair</ProfileMenuItemText>
            </ProfileMenuItem>
          </ProfileMenuCard>
        </ProfileMenuOverlay>
      </Modal>

      <ActiveWorkoutConflictModal
        visible={conflictDay !== null}
        activeDayName={activeWorkout?.dayName ?? ''}
        onResume={handleConflictResume}
        onRestart={handleConflictRestart}
        onClose={() => setConflictDay(null)}
      />
    </Container>
  );
};

export default HomeScreen;
