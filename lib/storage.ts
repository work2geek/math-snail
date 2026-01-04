import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const KEYS = {
  USER_PROGRESS: '@math_snail:user_progress',
  ACHIEVEMENTS: '@math_snail:achievements',
  PRACTICE_HISTORY: '@math_snail:practice_history',
  WRONG_QUESTIONS: '@math_snail:wrong_questions',
  PARENT_PASSWORD: '@math_snail:parent_password',
  SETTINGS: '@math_snail:settings',
};

// Data types
export interface UserProgress {
  stageId: number;
  levelId: number;
  completed: boolean;
  correctRate: number;
  lastPracticeTime: number;
  totalQuestions: number;
  correctAnswers: number;
}

export interface Achievement {
  snailId: string;
  unlocked: boolean;
  unlockedAt?: number;
  color: string;
  name: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: number;
  icon: string;
}

export interface PracticeRecord {
  date: number;
  type: 'subtraction' | 'mixed';
  correctCount: number;
  wrongCount: number;
  duration: number;
}

export interface WrongQuestion {
  question: string;
  userAnswer: number;
  correctAnswer: number;
  wrongCount: number;
  lastWrongTime: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  difficulty: 'easy' | 'normal' | 'hard';
}

// Storage service
export const storage = {
  // User progress
  async getUserProgress(): Promise<UserProgress[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_PROGRESS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading user progress:', error);
      return [];
    }
  },

  async saveUserProgress(progress: UserProgress[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_PROGRESS, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving user progress:', error);
    }
  },

  async updateLevelProgress(stageId: number, levelId: number, data: Partial<UserProgress>): Promise<void> {
    const progress = await this.getUserProgress();
    const index = progress.findIndex(p => p.stageId === stageId && p.levelId === levelId);
    
    if (index >= 0) {
      progress[index] = { ...progress[index], ...data };
    } else {
      progress.push({
        stageId,
        levelId,
        completed: false,
        correctRate: 0,
        lastPracticeTime: Date.now(),
        totalQuestions: 0,
        correctAnswers: 0,
        ...data,
      });
    }
    
    await this.saveUserProgress(progress);
  },

  // Achievements
  async getAchievements(): Promise<{ snails: Achievement[]; badges: Badge[] }> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ACHIEVEMENTS);
      return data ? JSON.parse(data) : { snails: [], badges: [] };
    } catch (error) {
      console.error('Error loading achievements:', error);
      return { snails: [], badges: [] };
    }
  },

  async saveAchievements(achievements: { snails: Achievement[]; badges: Badge[] }): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
    } catch (error) {
      console.error('Error saving achievements:', error);
    }
  },

  async unlockSnail(snailId: string): Promise<void> {
    const achievements = await this.getAchievements();
    const snail = achievements.snails.find(s => s.snailId === snailId);
    
    if (snail && !snail.unlocked) {
      snail.unlocked = true;
      snail.unlockedAt = Date.now();
      await this.saveAchievements(achievements);
    }
  },

  async unlockBadge(badgeId: string): Promise<void> {
    const achievements = await this.getAchievements();
    const badge = achievements.badges.find(b => b.id === badgeId);
    
    if (badge && !badge.unlocked) {
      badge.unlocked = true;
      badge.unlockedAt = Date.now();
      await this.saveAchievements(achievements);
    }
  },

  // Practice history
  async getPracticeHistory(): Promise<PracticeRecord[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.PRACTICE_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading practice history:', error);
      return [];
    }
  },

  async addPracticeRecord(record: PracticeRecord): Promise<void> {
    try {
      const history = await this.getPracticeHistory();
      history.push(record);
      // Keep only last 100 records
      if (history.length > 100) {
        history.shift();
      }
      await AsyncStorage.setItem(KEYS.PRACTICE_HISTORY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving practice record:', error);
    }
  },

  // Wrong questions
  async getWrongQuestions(): Promise<WrongQuestion[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.WRONG_QUESTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading wrong questions:', error);
      return [];
    }
  },

  async addWrongQuestion(question: WrongQuestion): Promise<void> {
    try {
      const wrongQuestions = await this.getWrongQuestions();
      const existing = wrongQuestions.find(q => q.question === question.question);
      
      if (existing) {
        existing.wrongCount++;
        existing.lastWrongTime = Date.now();
        existing.userAnswer = question.userAnswer;
      } else {
        wrongQuestions.push({
          ...question,
          wrongCount: 1,
          lastWrongTime: Date.now(),
        });
      }
      
      await AsyncStorage.setItem(KEYS.WRONG_QUESTIONS, JSON.stringify(wrongQuestions));
    } catch (error) {
      console.error('Error saving wrong question:', error);
    }
  },

  async clearWrongQuestions(): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.WRONG_QUESTIONS, JSON.stringify([]));
    } catch (error) {
      console.error('Error clearing wrong questions:', error);
    }
  },

  // Parent password
  async getParentPassword(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KEYS.PARENT_PASSWORD);
    } catch (error) {
      console.error('Error loading parent password:', error);
      return null;
    }
  },

  async setParentPassword(password: string): Promise<void> {
    try {
      // Simple hash for demo purposes - in production use proper encryption
      const hashed = Buffer.from(password).toString('base64');
      await AsyncStorage.setItem(KEYS.PARENT_PASSWORD, hashed);
    } catch (error) {
      console.error('Error saving parent password:', error);
    }
  },

  async verifyParentPassword(password: string): Promise<boolean> {
    try {
      const stored = await this.getParentPassword();
      if (!stored) return true; // No password set
      const hashed = Buffer.from(password).toString('base64');
      return stored === hashed;
    } catch (error) {
      console.error('Error verifying parent password:', error);
      return false;
    }
  },

  // Settings
  async getSettings(): Promise<AppSettings> {
    try {
      const data = await AsyncStorage.getItem(KEYS.SETTINGS);
      return data ? JSON.parse(data) : {
        soundEnabled: true,
        musicEnabled: true,
        voiceEnabled: false,
        difficulty: 'normal',
      };
    } catch (error) {
      console.error('Error loading settings:', error);
      return {
        soundEnabled: true,
        musicEnabled: true,
        voiceEnabled: false,
        difficulty: 'normal',
      };
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  },

  // Initialize default data
  async initializeDefaultData(): Promise<void> {
    const achievements = await this.getAchievements();
    
    // Initialize default snails if empty
    if (achievements.snails.length === 0) {
      const defaultSnails: Achievement[] = [
        { snailId: 'snail_1', unlocked: true, unlockedAt: Date.now(), color: '#FF6B9D', name: '粉红小蜗' },
        { snailId: 'snail_2', unlocked: false, color: '#4ECDC4', name: '青绿小蜗' },
        { snailId: 'snail_3', unlocked: false, color: '#FFE66D', name: '金黄小蜗' },
        { snailId: 'snail_4', unlocked: false, color: '#A8E6CF', name: '薄荷小蜗' },
        { snailId: 'snail_5', unlocked: false, color: '#C7CEEA', name: '紫罗兰小蜗' },
        { snailId: 'snail_6', unlocked: false, color: '#FFDAB9', name: '桃子小蜗' },
      ];
      
      const defaultBadges: Badge[] = [
        { id: 'badge_1', name: '初学者', description: '完成第一个关卡', unlocked: false, icon: '🌟' },
        { id: 'badge_2', name: '计算小能手', description: '连续答对10题', unlocked: false, icon: '🏆' },
        { id: 'badge_3', name: '蜗牛博士', description: '通关所有关卡', unlocked: false, icon: '🎓' },
        { id: 'badge_4', name: '勤奋之星', description: '练习100道题目', unlocked: false, icon: '⭐' },
        { id: 'badge_5', name: '完美主义者', description: '获得100%正确率', unlocked: false, icon: '💯' },
      ];
      
      await this.saveAchievements({ snails: defaultSnails, badges: defaultBadges });
    }
  },

  // Clear all data (for testing/reset)
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(KEYS));
    } catch (error) {
      console.error('Error clearing all data:', error);
    }
  },
};
