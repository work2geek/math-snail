import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProgress {
  stageId: number;
  levelId: number;
  questionsAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  unlockedSnails: number[];
  achievements: string[];
  totalScore: number;
}

export interface GameState {
  userProgress: UserProgress;
  isLoading: boolean;
  error: string | null;
}

export interface GameContextType {
  state: GameState;
  actions: {
    submitAnswer: (answer: number) => Promise<void>;
    completeLevel: () => Promise<void>;
    unlockSnail: (snailId: number) => Promise<void>;
    addAchievement: (achievementId: string) => Promise<void>;
    loadProgress: () => Promise<void>;
    resetProgress: () => Promise<void>;
  };
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// 初始进度数据
const DEFAULT_PROGRESS: UserProgress = {
  stageId: 1,
  levelId: 1,
  questionsAnswered: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  unlockedSnails: [1],
  achievements: [],
  totalScore: 0,
};

const STORAGE_KEY = 'math_snail_progress';

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>({
    userProgress: DEFAULT_PROGRESS,
    isLoading: true,
    error: null,
  });

  // 异步加载进度数据
  const loadProgress = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const progress = stored ? JSON.parse(stored) : DEFAULT_PROGRESS;
      setState(prev => ({
        ...prev,
        userProgress: progress,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error loading progress:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to load progress',
        isLoading: false,
      }));
    }
  }, []);

  // 异步保存进度数据到本地存储(后台处理)
  const saveProgress = useCallback(async (progress: UserProgress) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  }, []);

  // 异步提交答案 - 立即返回,后台保存
  const submitAnswer = useCallback(async (answer: number) => {
    const updatedProgress = {
      ...state.userProgress,
      questionsAnswered: state.userProgress.questionsAnswered + 1,
    };

    // 立即更新UI状态
    setState(prev => ({
      ...prev,
      userProgress: updatedProgress,
    }));

    // 后台异步保存数据,不阻塞UI
    setImmediate(() => {
      saveProgress(updatedProgress);
    });
  }, [state.userProgress, saveProgress]);

  // 异步完成关卡 - 立即返回,后台保存
  const completeLevel = useCallback(async () => {
    const updatedProgress = { ...state.userProgress };

    // 检查是否应该解锁下一关
    if (updatedProgress.levelId < 3) {
      updatedProgress.levelId += 1;
    } else if (updatedProgress.stageId < 3) {
      updatedProgress.stageId += 1;
      updatedProgress.levelId = 1;
    }

    // 立即更新状态
    setState(prev => ({
      ...prev,
      userProgress: updatedProgress,
    }));

    // 后台保存数据,不阻塞UI
    setImmediate(() => {
      saveProgress(updatedProgress);
    });
  }, [state.userProgress, saveProgress]);

  // 异步解锁蜗牛 - 立即返回,后台保存
  const unlockSnail = useCallback(async (snailId: number) => {
    setState(prev => {
      const unlockedSnails = new Set(prev.userProgress.unlockedSnails);
      unlockedSnails.add(snailId);
      
      const updatedProgress = {
        ...prev.userProgress,
        unlockedSnails: Array.from(unlockedSnails),
        totalScore: prev.userProgress.totalScore + 10,
      };

      // 后台保存数据
      setImmediate(() => {
        saveProgress(updatedProgress);
      });

      return {
        ...prev,
        userProgress: updatedProgress,
      };
    });
  }, [saveProgress]);

  // 异步添加成就 - 立即返回,后台保存
  const addAchievement = useCallback(async (achievementId: string) => {
    setState(prev => {
      const achievements = new Set(prev.userProgress.achievements);
      if (achievements.has(achievementId)) {
        return prev; // 已有此成就,不重复添加
      }

      achievements.add(achievementId);
      const updatedProgress = {
        ...prev.userProgress,
        achievements: Array.from(achievements),
        totalScore: prev.userProgress.totalScore + 5,
      };

      // 后台保存数据
      setImmediate(() => {
        saveProgress(updatedProgress);
      });

      return {
        ...prev,
        userProgress: updatedProgress,
      };
    });
  }, [saveProgress]);

  // 异步重置进度 - 立即返回,后台保存
  const resetProgress = useCallback(async () => {
    setState(prev => ({
      ...prev,
      userProgress: DEFAULT_PROGRESS,
    }));

    // 后台保存数据
    setImmediate(() => {
      saveProgress(DEFAULT_PROGRESS);
    });
  }, [saveProgress]);

  // 组件挂载时加载进度
  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const actions = {
    submitAnswer,
    completeLevel,
    unlockSnail,
    addAchievement,
    loadProgress,
    resetProgress,
  };

  return (
    <GameContext.Provider value={{ state, actions }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
