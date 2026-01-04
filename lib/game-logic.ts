// Question type
export interface Question {
  id: string;
  minuend: number;
  subtrahend: number;
  answer: number;
  displayText: string;
}

// Stage and level definitions
export interface Level {
  id: number;
  name: string;
  description: string;
  questionCount: number;
  type: 'visual' | 'fill' | 'challenge';
}

export interface Stage {
  id: number;
  name: string;
  description: string;
  levels: Level[];
}

export const STAGES: Stage[] = [
  {
    id: 1,
    name: '阶段1:数感启蒙',
    description: '通过蜗牛数量直观理解减法',
    levels: [
      { id: 1, name: '关卡1', description: '5以内减法', questionCount: 10, type: 'visual' },
      { id: 2, name: '关卡2', description: '5-8的减法', questionCount: 10, type: 'visual' },
      { id: 3, name: '关卡3', description: '8-10的减法', questionCount: 10, type: 'visual' },
    ],
  },
  {
    id: 2,
    name: '阶段2:符号认知',
    description: '将实物与符号结合',
    levels: [
      { id: 1, name: '关卡1', description: '填空练习', questionCount: 10, type: 'fill' },
      { id: 2, name: '关卡2', description: '进阶填空', questionCount: 15, type: 'fill' },
      { id: 3, name: '关卡3', description: '综合填空', questionCount: 15, type: 'fill' },
    ],
  },
  {
    id: 3,
    name: '阶段3:挑战关卡',
    description: '提升运算速度',
    levels: [
      { id: 1, name: '限时挑战', description: '60秒10题', questionCount: 10, type: 'challenge' },
      { id: 2, name: '速算大师', description: '60秒15题', questionCount: 15, type: 'challenge' },
      { id: 3, name: '蜗牛冠军', description: '60秒20题', questionCount: 20, type: 'challenge' },
    ],
  },
];

// Question generator
export class QuestionGenerator {
  private usedQuestions: Set<string> = new Set();

  generateQuestion(maxNumber: number = 10): Question {
    let minuend: number;
    let subtrahend: number;
    let questionKey: string;

    // Generate unique question
    do {
      minuend = Math.floor(Math.random() * maxNumber) + 1;
      subtrahend = Math.floor(Math.random() * minuend) + 1;
      questionKey = `${minuend}-${subtrahend}`;
    } while (this.usedQuestions.has(questionKey) && this.usedQuestions.size < maxNumber * maxNumber);

    this.usedQuestions.add(questionKey);

    const answer = minuend - subtrahend;
    const id = `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      id,
      minuend,
      subtrahend,
      answer,
      displayText: `${minuend} - ${subtrahend} = ?`,
    };
  }

  generateQuestions(count: number, maxNumber: number = 10): Question[] {
    this.usedQuestions.clear();
    const questions: Question[] = [];

    for (let i = 0; i < count; i++) {
      questions.push(this.generateQuestion(maxNumber));
    }

    return questions;
  }

  generateFillQuestion(maxNumber: number = 10): Question & { fillType: 'minuend' | 'subtrahend' | 'answer' } {
    const baseQuestion = this.generateQuestion(maxNumber);
    const fillTypes: ('minuend' | 'subtrahend' | 'answer')[] = ['minuend', 'subtrahend', 'answer'];
    const fillType = fillTypes[Math.floor(Math.random() * fillTypes.length)];

    let displayText: string;
    let answer: number;

    switch (fillType) {
      case 'minuend':
        displayText = `□ - ${baseQuestion.subtrahend} = ${baseQuestion.answer}`;
        answer = baseQuestion.minuend;
        break;
      case 'subtrahend':
        displayText = `${baseQuestion.minuend} - □ = ${baseQuestion.answer}`;
        answer = baseQuestion.subtrahend;
        break;
      case 'answer':
      default:
        displayText = `${baseQuestion.minuend} - ${baseQuestion.subtrahend} = □`;
        answer = baseQuestion.answer;
        break;
    }

    return {
      ...baseQuestion,
      displayText,
      answer,
      fillType,
    };
  }

  reset(): void {
    this.usedQuestions.clear();
  }
}

// Answer validation
export function validateAnswer(question: Question, userAnswer: number): boolean {
  return question.answer === userAnswer;
}

// Score calculation
export function calculateScore(correctCount: number, totalCount: number): number {
  if (totalCount === 0) return 0;
  return Math.round((correctCount / totalCount) * 100);
}

// Achievement checking
export function checkAchievements(stats: {
  totalQuestions: number;
  correctCount: number;
  consecutiveCorrect: number;
  allLevelsCompleted: boolean;
}): string[] {
  const unlockedBadges: string[] = [];

  // Badge 1: Complete first level
  if (stats.totalQuestions >= 10) {
    unlockedBadges.push('badge_1');
  }

  // Badge 2: 10 consecutive correct
  if (stats.consecutiveCorrect >= 10) {
    unlockedBadges.push('badge_2');
  }

  // Badge 3: Complete all levels
  if (stats.allLevelsCompleted) {
    unlockedBadges.push('badge_3');
  }

  // Badge 4: Practice 100 questions
  if (stats.totalQuestions >= 100) {
    unlockedBadges.push('badge_4');
  }

  // Badge 5: 100% correct rate (at least 10 questions)
  if (stats.totalQuestions >= 10 && stats.correctCount === stats.totalQuestions) {
    unlockedBadges.push('badge_5');
  }

  return unlockedBadges;
}

// Snail unlock logic
export function checkSnailUnlock(correctAnswersCount: number): string | null {
  // Unlock a new snail every 5 correct answers
  const snailIndex = Math.floor(correctAnswersCount / 5);
  const snailIds = ['snail_1', 'snail_2', 'snail_3', 'snail_4', 'snail_5', 'snail_6'];
  
  if (snailIndex > 0 && snailIndex < snailIds.length) {
    return snailIds[snailIndex];
  }
  
  return null;
}

// Get level max number based on stage and level
export function getLevelMaxNumber(stageId: number, levelId: number): number {
  if (stageId === 1) {
    if (levelId === 1) return 5;
    if (levelId === 2) return 8;
    if (levelId === 3) return 10;
  }
  return 10;
}

// Format time (seconds to mm:ss)
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Generate answer options for multiple choice
export function generateAnswerOptions(correctAnswer: number, count: number = 4): number[] {
  const options = new Set<number>([correctAnswer]);
  
  while (options.size < count) {
    const offset = Math.floor(Math.random() * 6) - 3; // -3 to +3
    const option = Math.max(0, correctAnswer + offset);
    if (option !== correctAnswer) {
      options.add(option);
    }
  }
  
  // Shuffle options
  return Array.from(options).sort(() => Math.random() - 0.5);
}
