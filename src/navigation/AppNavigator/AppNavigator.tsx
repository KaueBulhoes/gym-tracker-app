import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import { colors } from '../../constants';
import ResetPasswordScreen from '../../screens/Auth/ResetPasswordScreen/ResetPasswordScreen';
import ExercisesScreen from '../../screens/Exercises/ExercisesScreen';
import HomeScreen from '../../screens/Home/HomeScreen';
import OnboardingScreen from '../../screens/Onboarding/OnboardingScreen';
import SettingsScreen from '../../screens/Settings/SettingsScreen';
import StatisticsScreen from '../../screens/Statistics/StatisticsScreen';
import ActiveWorkoutScreen from '../../screens/Workout/ActiveWorkoutScreen';
import AddWorkoutExercisesScreen from '../../screens/Workout/AddWorkoutExercisesScreen';
import AddWorkoutPlanScreen from '../../screens/Workout/AddWorkoutPlanScreen';
import WorkoutDayScreen from '../../screens/Workout/WorkoutDayScreen';
import WorkoutFeedbackScreen from '../../screens/Workout/WorkoutFeedbackScreen';
import WorkoutOverviewScreen from '../../screens/Workout/WorkoutOverviewScreen';
import WorkoutPlansScreen from '../../screens/Workout/WorkoutPlansScreen';
import { useRestNotificationNavigation } from '../../hooks/useRestNotificationNavigation';
import { useProfileStore } from '../../stores/profileStore';
import { useWorkoutStore } from '../../stores/workoutStore';
import type { AppStackParamList } from '../types';
import { LoadingContainer } from './AppNavigator.styles';

const Stack = createNativeStackNavigator<AppStackParamList>();

const AppNavigator: React.FC = () => {
    const isOnboardingComplete = useProfileStore((s) => s.isOnboardingComplete);
    const isProfileLoaded = useProfileStore((s) => s.isProfileLoaded);
    const loadProfile = useProfileStore((s) => s.loadProfile);
    const loadPlans = useWorkoutStore((s) => s.loadPlans);
    const loadSessions = useWorkoutStore((s) => s.loadSessions);
    const hydrateActiveWorkout = useWorkoutStore((s) => s.hydrateActiveWorkout);

    useRestNotificationNavigation(isProfileLoaded);

    useEffect(() => {
        loadProfile();
        loadPlans();
        loadSessions();
        hydrateActiveWorkout();
    }, [loadProfile, loadPlans, loadSessions, hydrateActiveWorkout]);

    if (!isProfileLoaded) {
        return (
            <LoadingContainer>
                <ActivityIndicator size="large" color={colors.primary} />
            </LoadingContainer>
        );
    }

    return (
        <Stack.Navigator
            screenOptions={{ headerShown: false }}
            initialRouteName={isOnboardingComplete ? 'Home' : 'Onboarding'}
        >
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="WorkoutPlans" component={WorkoutPlansScreen} />
            <Stack.Screen name="AddWorkoutPlan" component={AddWorkoutPlanScreen} />
            <Stack.Screen name="AddWorkoutExercises" component={AddWorkoutExercisesScreen} />
            <Stack.Screen name="WorkoutDay" component={WorkoutDayScreen} />
            <Stack.Screen name="WorkoutOverview" component={WorkoutOverviewScreen} />
            <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
            <Stack.Screen name="WorkoutFeedback" component={WorkoutFeedbackScreen} />
            <Stack.Screen name="Statistics" component={StatisticsScreen} />
            <Stack.Screen name="Exercises" component={ExercisesScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </Stack.Navigator>
    );
};

export default AppNavigator;
