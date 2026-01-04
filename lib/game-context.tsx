import React, { createContext, useContext, useReducer, useEffect, ReactNode, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { storage, UserProgress, Achievement, Badge, AppSettings } from './storage';
import { Question, QuestionGenerator, validateAnswer, checkAchievements, checkSnailUnlock } from './game-logic';

// State type
interface GameState {
  userProgress: UserProgress[];
  achievements: {
    snails: Achievement[];
    badges: Badge[];
  };
  settings: AppSettings;
  currentQuestion: Question | null;
  currentStage: number;
  currentLevel: number;
  questionIndex: number;
  correctCount: number;
  wrongCount: number;
  consecutiveCorrect: number;
  totalCorrectAnswers: number;
  isLoading: boolean;
}

// Action types
type GameAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOAD_DATA'; payload: { progress: UserProgress[]; achievements: { snails: Achievement[]; badges: Badge[] }; settings: AppSettings } }
  | { type: 'START_LEVEL'; payload: { stageId: number; levelId: number; question: Question } }
  | { type: 'NEXT_QUESTION'; payload: Question }
  | { type: 'ANSWER_CORRECT' }
  | { type: 'ANSWER_WRONG' }
  | { type: 'COMPLETE_LEVEL' }
  | { type: 'UNLOCK_SNAIL'; payload: string }
  | { type: 'UNLOCK_BADGE'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: AppSettings }
  | { type: 'RESET_GAME' };

// Initial state
const initialState: GameState = {
  userProgress: [],
  achievements: { snails: [], badges: [] },
  settings: {
    soundEnabled: true,
    musicEnabled: true,
    voiceEnabled: false,
    difficulty: 'normal',
  },
  currentQuestion: null,
  currentStage: 0,
  currentLevel: 0,
  questionIndex: 0,
  correctCount: 0,
  wrongCount: 0,
  consecutiveCorrect: 0,
  totalCorrectAnswers: 0,
  isLoading: true,
};

// Reducer
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'LOAD_DATA':
      return {
        ...state,
        userProgress: action.payload.progress,
        achievements: action.payload.achievements,
        settings: action.payload.settings,
        totalCorrectAnswers: action.payload.progress.reduce((sum, p) => sum + p.correctAnswers, 0),
        isLoading: false,
      };

    case 'START_LEVEL':
      return {
        ...state,
        currentStage: action.payload.stageId,
        currentLevel: action.payload.levelId,
        currentQuestion: action.payload.question,
        questionIndex: 0,
        correctCount: 0,
        wrongCount: 0,
        consecutiveCorrect: 0,
      };

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestion: action.payload,
        questionIndex: state.questionIndex + 1,
      };

    case 'ANSWER_CORRECT':
      return {
        ...state,
        correctCount: state.correctCount + 1,
        consecutiveCorrect: state.consecutiveCorrect + 1,
        totalCorrectAnswers: state.totalCorrectAnswers + 1,
      };

    case 'ANSWER_WRONG':
      return {
        ...state,
        wrongCount: state.wrongCount + 1,
        consecutiveCorrect: 0,
      };

    case 'COMPLETE_LEVEL':
      return {
        ...state,
        currentQuestion: null,
        currentStage: 0,
        currentLevel: 0,
      };

    case 'UNLOCK_SNAIL':
      return {
        ...state,
        achievements: {
          ...state.achievements,
          snails: state.achievements.snails.map(snail =>
            snail.snailId === action.payload
              ? { ...snail, unlocked: true, unlockedAt: Date.now() }
              : snail
          ),
        },
      };

    case 'UNLOCK_BADGE':
      return {
        ...state,
        achievements: {
          ...state.achievements,
          badges: state.achievements.badges.map(badge =>
            badge.id === action.payload
              ? { ...badge, unlocked: true, unlockedAt: Date.now() }
              : badge
          ),
        },
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: action.payload,
      };

    case 'RESET_GAME':
      return {
        ...initialState,
        isLoading: false,
      };

    default:
      return state;
  }
}

// Context
const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  actions: {
    loadGameData: () => Promise<void>;
    startLevel: (stageId: number, levelId: number, maxNumber: number, questionCount: number) => void;
    submitAnswer: (userAnswer: number) => Promise<boolean>;
    completeLevel: () => Promise<void>;
    updateSettings: (settings: AppSettings) => Promise<void>;
    resetGame: () => Promise<void>;
  };
} | undefined>(undefined);

// Provider
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const questionGeneratorRef = React.useRef(new QuestionGenerator());

  // Load game data on mount
  useEffect(() => {
    loadGameData();
  }, []);

  // Reload data when app comes back from background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // App has come to the foreground, reload data
        loadGameData();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const loadGameData = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    await storage.initializeDefaultData();
    
    const progress = await storage.getUserProgress();
    const achievements = await storage.getAchievements();
    const settings = await storage.getSettings();
    
    dispatch({
      type: 'LOAD_DATA',
      payload: { progress, achievements, settings },
    });
  };

  const startLevel = (stageId: number, levelId: number, maxNumber: number, questionCount: number) => {
    questionGeneratorRef.current.reset();
    const firstQuestion = questionGeneratorRef.current.generateQuestion(maxNumber);
    
    dispatch({
      type: 'START_LEVEL',
      payload: { stageId, levelId, question: firstQuestion },
    });
  };

  const submitAnswer = async (userAnswer: number): Promise<boolean> => {
    if (!state.currentQuestion) return false;

    const isCorrect = validateAnswer(state.currentQuestion, userAnswer);

    if (isCorrect) {
      dispatch({ type: 'ANSWER_CORRECT' });
      
      // Check for snail unlock
      const newSnailId = checkSnailUnlock(state.totalCorrectAnswers + 1);
      if (newSnailId) {
        await storage.unlockSnail(newSnailId);
        dispatch({ type: 'UNLOCK_SNAIL', payload: newSnailId });
      }
    } else {
      dispatch({ type: 'ANSWER_WRONG' });
      
      // Save wrong question
      await storage.addWrongQuestion({
        question: state.currentQuestion.displayText,
        userAnswer,
        correctAnswer: state.currentQuestion.answer,
        wrongCount: 1,
        lastWrongTime: Date.now(),
      });
    }

    return isCorrect;
  };

  const completeLevel = async () => {
    const { currentStage, currentLevel, correctCount, wrongCount } = state;
    const totalQuestions = correctCount + wrongCount;
    const correctRate = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    // Update progress
    await storage.updateLevelProgress(currentStage, currentLevel, {
      completed: true,
      correctRate,
      lastPracticeTime: Date.now(),
      totalQuestions,
      correctAnswers: correctCount,
    });

    // Check for badge unlocks
    const allProgress = await storage.getUserProgress();
    const totalCorrect = allProgress.reduce((sum, p) => sum + p.correctAnswers, 0);
    const allLevelsCompleted = allProgress.filter(p => p.completed).length >= 9; // 3 stages * 3 levels

    const unlockedBadges = checkAchievements({
      totalQuestions: allProgress.reduce((sum, p) => sum + p.totalQuestions, 0),
      correctCount: totalCorrect,
      consecutiveCorrect: state.consecutiveCorrect,
      allLevelsCompleted,
    });

    for (const badgeId of unlockedBadges) {
      const badge = state.achievements.badges.find(b => b.id === badgeId);
      if (badge && !badge.unlocked) {
        await storage.unlockBadge(badgeId);
        dispatch({ type: 'UNLOCK_BADGE', payload: badgeId });
      }
    }

    dispatch({ type: 'COMPLETE_LEVEL' });
  };

  const updateSettings = async (settings: AppSettings) => {
    await storage.saveSettings(settings);
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  };

  const resetGame = async () => {
    await storage.clearAllData();
    await storage.initializeDefaultData();
    dispatch({ type: 'RESET_GAME' });
    await loadGameData();
  };

  const actions = {
    loadGameData,
    startLevel,
    submitAnswer,
    completeLevel,
    updateSettings,
    resetGame,
  };

  return (
    <GameContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </GameContext.Provider>
  );
}

// Hook
export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
