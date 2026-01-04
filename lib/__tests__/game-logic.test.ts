import { describe, it, expect } from 'vitest';
import {
  QuestionGenerator,
  validateAnswer,
  calculateScore,
  checkAchievements,
  checkSnailUnlock,
  getLevelMaxNumber,
  formatTime,
  generateAnswerOptions,
  STAGES,
} from '../game-logic';

describe('QuestionGenerator', () => {
  it('should generate a valid question', () => {
    const generator = new QuestionGenerator();
    const question = generator.generateQuestion(10);

    expect(question.minuend).toBeGreaterThanOrEqual(1);
    expect(question.minuend).toBeLessThanOrEqual(10);
    expect(question.subtrahend).toBeGreaterThanOrEqual(1);
    expect(question.subtrahend).toBeLessThanOrEqual(question.minuend);
    expect(question.answer).toBe(question.minuend - question.subtrahend);
    expect(question.displayText).toBe(`${question.minuend} - ${question.subtrahend} = ?`);
  });

  it('should generate multiple unique questions', () => {
    const generator = new QuestionGenerator();
    const questions = generator.generateQuestions(5, 10);

    expect(questions).toHaveLength(5);
    
    const questionKeys = questions.map(q => `${q.minuend}-${q.subtrahend}`);
    const uniqueKeys = new Set(questionKeys);
    expect(uniqueKeys.size).toBe(5);
  });

  it('should reset used questions', () => {
    const generator = new QuestionGenerator();
    generator.generateQuestions(5, 10);
    generator.reset();
    
    const newQuestions = generator.generateQuestions(5, 10);
    expect(newQuestions).toHaveLength(5);
  });
});

describe('validateAnswer', () => {
  it('should validate correct answer', () => {
    const question = {
      id: 'test',
      minuend: 5,
      subtrahend: 2,
      answer: 3,
      displayText: '5 - 2 = ?',
    };

    expect(validateAnswer(question, 3)).toBe(true);
    expect(validateAnswer(question, 2)).toBe(false);
    expect(validateAnswer(question, 5)).toBe(false);
  });
});

describe('calculateScore', () => {
  it('should calculate correct percentage', () => {
    expect(calculateScore(8, 10)).toBe(80);
    expect(calculateScore(10, 10)).toBe(100);
    expect(calculateScore(0, 10)).toBe(0);
    expect(calculateScore(5, 10)).toBe(50);
  });

  it('should handle zero total count', () => {
    expect(calculateScore(0, 0)).toBe(0);
  });
});

describe('checkAchievements', () => {
  it('should unlock badge_1 after 10 questions', () => {
    const badges = checkAchievements({
      totalQuestions: 10,
      correctCount: 8,
      consecutiveCorrect: 5,
      allLevelsCompleted: false,
    });

    expect(badges).toContain('badge_1');
  });

  it('should unlock badge_2 after 10 consecutive correct', () => {
    const badges = checkAchievements({
      totalQuestions: 15,
      correctCount: 12,
      consecutiveCorrect: 10,
      allLevelsCompleted: false,
    });

    expect(badges).toContain('badge_2');
  });

  it('should unlock badge_3 when all levels completed', () => {
    const badges = checkAchievements({
      totalQuestions: 100,
      correctCount: 80,
      consecutiveCorrect: 5,
      allLevelsCompleted: true,
    });

    expect(badges).toContain('badge_3');
  });

  it('should unlock badge_4 after 100 questions', () => {
    const badges = checkAchievements({
      totalQuestions: 100,
      correctCount: 80,
      consecutiveCorrect: 5,
      allLevelsCompleted: false,
    });

    expect(badges).toContain('badge_4');
  });

  it('should unlock badge_5 with 100% correct rate', () => {
    const badges = checkAchievements({
      totalQuestions: 10,
      correctCount: 10,
      consecutiveCorrect: 10,
      allLevelsCompleted: false,
    });

    expect(badges).toContain('badge_5');
  });
});

describe('checkSnailUnlock', () => {
  it('should unlock snails at correct intervals', () => {
    expect(checkSnailUnlock(0)).toBeNull();
    expect(checkSnailUnlock(4)).toBeNull();
    expect(checkSnailUnlock(5)).toBe('snail_2');
    expect(checkSnailUnlock(10)).toBe('snail_3');
    expect(checkSnailUnlock(15)).toBe('snail_4');
    expect(checkSnailUnlock(20)).toBe('snail_5');
    expect(checkSnailUnlock(25)).toBe('snail_6');
    expect(checkSnailUnlock(30)).toBeNull();
  });
});

describe('getLevelMaxNumber', () => {
  it('should return correct max number for stage 1', () => {
    expect(getLevelMaxNumber(1, 1)).toBe(5);
    expect(getLevelMaxNumber(1, 2)).toBe(8);
    expect(getLevelMaxNumber(1, 3)).toBe(10);
  });

  it('should return 10 for other stages', () => {
    expect(getLevelMaxNumber(2, 1)).toBe(10);
    expect(getLevelMaxNumber(3, 1)).toBe(10);
  });
});

describe('formatTime', () => {
  it('should format time correctly', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(30)).toBe('00:30');
    expect(formatTime(60)).toBe('01:00');
    expect(formatTime(125)).toBe('02:05');
  });
});

describe('generateAnswerOptions', () => {
  it('should generate correct number of options', () => {
    const options = generateAnswerOptions(5, 4);
    expect(options).toHaveLength(4);
  });

  it('should include correct answer', () => {
    const options = generateAnswerOptions(5, 4);
    expect(options).toContain(5);
  });

  it('should generate unique options', () => {
    const options = generateAnswerOptions(5, 4);
    const uniqueOptions = new Set(options);
    expect(uniqueOptions.size).toBe(4);
  });

  it('should not include negative numbers', () => {
    const options = generateAnswerOptions(0, 4);
    expect(options.every(o => o >= 0)).toBe(true);
  });
});

describe('STAGES', () => {
  it('should have 3 stages', () => {
    expect(STAGES).toHaveLength(3);
  });

  it('should have 3 levels per stage', () => {
    STAGES.forEach(stage => {
      expect(stage.levels).toHaveLength(3);
    });
  });

  it('should have valid stage structure', () => {
    STAGES.forEach(stage => {
      expect(stage.id).toBeGreaterThan(0);
      expect(stage.name).toBeTruthy();
      expect(stage.description).toBeTruthy();
      
      stage.levels.forEach(level => {
        expect(level.id).toBeGreaterThan(0);
        expect(level.name).toBeTruthy();
        expect(level.description).toBeTruthy();
        expect(level.questionCount).toBeGreaterThan(0);
        expect(['visual', 'fill', 'challenge']).toContain(level.type);
      });
    });
  });
});
