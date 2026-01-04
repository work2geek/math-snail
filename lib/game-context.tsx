import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storage, UserProgress, Achievement, Badge, AppSettings } from './storage';
import { Question, QuestionGenerator, validateAnswer, checkAchievements, checkSnailUnlock } from './game-logic';

// State type
export interface GameState {
  userProgress: UserProgress[];
  achievements: {
    snails: (Achievement & { unlocked: boolean })[];
    badges: (Badge & { unlocked: boolean })[];
  };
  settings: Partial<AppSettings>;
  totalCorrectAnswers: number;
  isLoading: boolean;
  currentLevel: {
    stageId: number;
    levelId: number;
    maxNumber: number;
    questionCount: number;
  } | null;
}

// Action types
type GameAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOAD_DATA'; payload: { progress: UserProgress[]; achievements: any; settings: AppSettings } }
  | { type: 'SUBMIT_ANSWER'; payload: { correct: boolean } }
  | { type: 'COMPLETE_LEVEL' }
  | { type: 'RESET_GAME' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> };

const initialState: GameState = {
  userProgress: [],
  achievements: {
    snails: [],
    badges: [],
  },
  settings: {
    soundEnabled: true,
    musicEnabled: false,
    voiceEnabled: false,
    difficulty: 'normal' as const,
  },
  totalCorrectAnswers: 0,
  isLoading: true,
  currentLevel: null,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'LOAD_DATA': {
      const { progress, achievements, settings } = action.payload;
      const totalCorrect = progress.reduce((sum, p) => sum + p.correctAnswers, 0);
      return {
        ...state,
        userProgress: progress,
        achievements: {
          snails: achievements.snails || [],
          badges: achievements.badges || [],
        },
        settings: { ...state.settings, ...settings },
        totalCorrectAnswers: totalCorrect,
        isLoading: false,
      };
    }

    case 'SUBMIT_ANSWER':
      return {
        ...state,
        totalCorrectAnswers: state.totalCorrectAnswers + (action.payload.correct ? 1 : 0),
      };

    case 'COMPLETE_LEVEL':
      return state;

    case 'RESET_GAME':
      return initialState;

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    default:
      return state;
  }
}

// Context
interface GameContextType {
  state: GameState;
  actions: {
    submitAnswer: (answer: number) => Promise<void>;
    completeLevel: () => Promise<void>;
    resetGame: () => Promise<void>;
    updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  };
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const questionGeneratorRef = React.useRef(new QuestionGenerator());

  // Load game data on mount
  useEffect(() => {
    loadGameData();
  }, []);

  // Reload data when app comes back from background
  useEffect(() => {
    let subscription: any = null;
    
    try {
      subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
          // App has come to the foreground, reload data
          loadGameData();
        }
      });
    } catch (error) {
      console.warn('AppState listener not available on this platform');
    }

    return () => {
      if (subscription) {
        try {
          subscription.remove();
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const loadGameData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      await storage.initializeDefaultData();
      
      const progress = await storage.getUserProgress();
      const achievements = await storage.getAchievements();
      const settings = await storage.getSettings();
      
      dispatch({
        type: 'LOAD_DATA',
        payload: { progress, achievements, settings },
      });
    } catch (error) {
      console.error('Error loading game data:', error);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const submitAnswer = async (answer: number) => {
    try {
      const correct = true; // Validation happens in the game screen
      dispatch({ type: 'SUBMIT_ANSWER', payload: { correct } });
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const completeLevel = async () => {
    try {
      dispatch({ type: 'COMPLETE_LEVEL' });
      await loadGameData(); // Reload to update achievements
    } catch (error) {
      console.error('Error completing level:', error);
    }
  };

  const resetGame = async () => {
    try {
      await storage.clearAllData();
      dispatch({ type: 'RESET_GAME' });
      await loadGameData();
    } catch (error) {
      console.error('Error resetting game:', error);
    }
  };

  const updateSettings = async (settings: Partial<AppSettings>) => {
    try {
      // Save settings to storage
      const currentSettings = await storage.getSettings();
      const updated = { ...currentSettings, ...settings };
      await AsyncStorage.setItem('@math_snail:settings', JSON.stringify(updated));
      dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const value: GameContextType = {
    state,
    actions: {
      submitAnswer,
      completeLevel,
      resetGame,
      updateSettings,
    },
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}
