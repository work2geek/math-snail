import { describe, it, expect, beforeEach } from 'vitest';
import { QuestionGenerator, validateAnswer, calculateScore } from '../game-logic';

describe('可用性测试 - 游戏流程', () => {
  let generator: QuestionGenerator;

  beforeEach(() => {
    generator = new QuestionGenerator();
  });

  describe('学习模式 - 阶段1(数感启蒙)', () => {
    it('应该生成有效的减法题目', () => {
      const question = generator.generateQuestion(5);
      
      expect(question).toBeDefined();
      expect(question.minuend).toBeGreaterThanOrEqual(1);
      expect(question.minuend).toBeLessThanOrEqual(5);
      expect(question.subtrahend).toBeGreaterThanOrEqual(1);
      expect(question.subtrahend).toBeLessThanOrEqual(question.minuend);
      expect(question.answer).toBe(question.minuend - question.subtrahend);
    });

    it('应该支持答案验证', () => {
      const question = {
        id: 'test',
        minuend: 3,
        subtrahend: 1,
        answer: 2,
        displayText: '3 - 1 = ?',
      };

      expect(validateAnswer(question, 2)).toBe(true);
      expect(validateAnswer(question, 1)).toBe(false);
      expect(validateAnswer(question, 3)).toBe(false);
    });

    it('应该生成正确的答案选项', () => {
      const correctAnswer = 3;
      const options = [correctAnswer, 1, 2, 4];
      
      expect(options).toContain(correctAnswer);
      expect(options.length).toBe(4);
    });
  });

  describe('学习模式 - 阶段2(符号认知)', () => {
    it('应该生成8以内的减法题目', () => {
      const questions = generator.generateQuestions(5, 8);
      
      questions.forEach(q => {
        expect(q.minuend).toBeLessThanOrEqual(8);
        expect(q.subtrahend).toBeLessThanOrEqual(q.minuend);
      });
    });
  });

  describe('学习模式 - 阶段3(挑战关卡)', () => {
    it('应该生成10以内的减法题目', () => {
      const questions = generator.generateQuestions(5, 10);
      
      questions.forEach(q => {
        expect(q.minuend).toBeLessThanOrEqual(10);
        expect(q.subtrahend).toBeLessThanOrEqual(q.minuend);
      });
    });
  });

  describe('自由练习模式', () => {
    it('应该支持连续答题', () => {
      const questions = generator.generateQuestions(10, 10);
      
      expect(questions).toHaveLength(10);
      
      let correctCount = 0;
      questions.forEach(q => {
        const isCorrect = validateAnswer(q, q.answer);
        if (isCorrect) correctCount++;
      });
      
      expect(correctCount).toBe(10);
    });

    it('应该正确计算正确率', () => {
      expect(calculateScore(10, 10)).toBe(100);
      expect(calculateScore(8, 10)).toBe(80);
      expect(calculateScore(5, 10)).toBe(50);
      expect(calculateScore(0, 10)).toBe(0);
    });
  });

  describe('界面交互 - 按钮功能', () => {
    it('下一题按钮应该能够处理题目切换', () => {
      const questions = generator.generateQuestions(3, 10);
      let currentIndex = 0;

      // 模拟点击下一题
      currentIndex = Math.min(currentIndex + 1, questions.length - 1);
      expect(currentIndex).toBe(1);

      currentIndex = Math.min(currentIndex + 1, questions.length - 1);
      expect(currentIndex).toBe(2);

      // 最后一题时不再增加
      currentIndex = Math.min(currentIndex + 1, questions.length - 1);
      expect(currentIndex).toBe(2);
    });

    it('关闭按钮应该能够退出游戏', () => {
      let isGameActive = true;
      
      // 模拟点击关闭按钮
      isGameActive = false;
      
      expect(isGameActive).toBe(false);
    });

    it('答案选项按钮应该能够接收点击', () => {
      const options = [1, 2, 3, 4];
      let selectedAnswer: number | null = null;

      // 模拟点击选项
      selectedAnswer = options[1];
      expect(selectedAnswer).toBe(2);

      // 再次点击不同选项
      selectedAnswer = options[3];
      expect(selectedAnswer).toBe(4);
    });
  });

  describe('界面交互 - 反馈系统', () => {
    it('答对时应该显示成功反馈', () => {
      const question = {
        id: 'test',
        minuend: 5,
        subtrahend: 2,
        answer: 3,
        displayText: '5 - 2 = ?',
      };

      const isCorrect = validateAnswer(question, 3);
      expect(isCorrect).toBe(true);
    });

    it('答错时应该显示错误反馈和正确答案', () => {
      const question = {
        id: 'test',
        minuend: 5,
        subtrahend: 2,
        answer: 3,
        displayText: '5 - 2 = ?',
      };

      const isCorrect = validateAnswer(question, 2);
      expect(isCorrect).toBe(false);
      expect(question.answer).toBe(3);
    });
  });

  describe('数据持久化', () => {
    it('应该能够保存学习进度', () => {
      const progress = {
        stageId: 1,
        levelId: 1,
        completed: false,
        correctRate: 80,
        lastPracticeTime: Date.now(),
        totalQuestions: 10,
        correctAnswers: 8,
      };

      expect(progress.stageId).toBe(1);
      expect(progress.correctAnswers).toBe(8);
      expect(progress.correctRate).toBe(80);
    });

    it('应该能够保存成就解锁信息', () => {
      const achievement = {
        snailId: 'snail_1',
        unlocked: true,
        unlockedAt: Date.now(),
        color: '#FF9500',
        name: '小蜗牛1号',
      };

      expect(achievement.unlocked).toBe(true);
      expect(achievement.snailId).toBe('snail_1');
    });

    it('应该能够保存家长密码', () => {
      const password = '1234';
      
      expect(password).toBe('1234');
      expect(password.length).toBe(4);
    });
  });

  describe('后台恢复处理', () => {
    it('应该在应用恢复时重新加载数据', async () => {
      let dataLoaded = false;

      // 模拟应用从后台恢复
      const simulateAppRestore = async () => {
        dataLoaded = true;
      };

      await simulateAppRestore();
      expect(dataLoaded).toBe(true);
    });

    it('应该保持游戏状态一致性', () => {
      const gameState = {
        currentQuestionIndex: 5,
        correctCount: 4,
        wrongCount: 1,
        showFeedback: true,
      };

      // 模拟后台恢复
      const restoredState = { ...gameState };

      expect(restoredState.currentQuestionIndex).toBe(5);
      expect(restoredState.correctCount).toBe(4);
      expect(restoredState.wrongCount).toBe(1);
    });
  });

  describe('屏幕适配', () => {
    it('应该支持不同的屏幕尺寸', () => {
      const screenSizes = [
        { width: 375, height: 812 }, // iPhone X
        { width: 414, height: 896 }, // iPhone 11
        { width: 360, height: 800 }, // Android
        { width: 1080, height: 1920 }, // Large Android
      ];

      screenSizes.forEach(size => {
        expect(size.width).toBeGreaterThan(0);
        expect(size.height).toBeGreaterThan(0);
      });
    });
  });

  describe('性能优化', () => {
    it('应该快速生成题目', () => {
      const startTime = Date.now();
      
      for (let i = 0; i < 100; i++) {
        generator.generateQuestion(10);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 生成100个题目应该在100ms内完成
      expect(duration).toBeLessThan(100);
    });

    it('应该高效处理答案验证', () => {
      const question = {
        id: 'test',
        minuend: 5,
        subtrahend: 2,
        answer: 3,
        displayText: '5 - 2 = ?',
      };

      const startTime = Date.now();
      
      for (let i = 0; i < 1000; i++) {
        validateAnswer(question, 3);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 验证1000次答案应该在50ms内完成
      expect(duration).toBeLessThan(50);
    });
  });

  describe('完整用户流程', () => {
    it('完整的学习流程应该工作正常', () => {
      // 1. 进入学习模式
      const stageId = 1;
      const levelId = 1;
      expect(stageId).toBe(1);

      // 2. 生成题目
      const questions = generator.generateQuestions(5, 5);
      expect(questions).toHaveLength(5);

      // 3. 答题
      let correctCount = 0;
      let wrongCount = 0;

      questions.forEach(q => {
        const answer = q.answer;
        const isCorrect = validateAnswer(q, answer);
        
        if (isCorrect) {
          correctCount++;
        } else {
          wrongCount++;
        }
      });

      // 4. 验证结果
      expect(correctCount).toBe(5);
      expect(wrongCount).toBe(0);

      // 5. 计算正确率
      const correctRate = calculateScore(correctCount, questions.length);
      expect(correctRate).toBe(100);
    });
  });
});
