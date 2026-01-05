import { Text, View, Pressable, ScrollView } from "react-native";
import { memo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router, useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { QuestionGenerator, getLevelMaxNumber, generateAnswerOptions, STAGES } from "@/lib/game-logic";

// 优化的答案选项组件 - 使用memo避免不必要重新渲染
const AnswerOption = memo(({ 
  option, 
  isSelected, 
  showCorrect, 
  showWrong, 
  colors, 
  onPress, 
  disabled 
}: {
  option: number;
  isSelected: boolean;
  showCorrect: boolean;
  showWrong: boolean;
  colors: any;
  onPress: () => void;
  disabled: boolean;
}) => {
  const backgroundColor = showCorrect
    ? colors.success + '20'
    : showWrong
    ? colors.error + '20'
    : colors.surface;

  const borderColor = showCorrect
    ? colors.success
    : showWrong
    ? colors.error
    : isSelected
    ? colors.primary
    : colors.border;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
      style={({ pressed }) => [
        {
          transform: [{ scale: pressed && !disabled ? 0.95 : 1 }],
          opacity: disabled && !showCorrect && !showWrong ? 0.5 : 1,
        },
      ]}
    >
      <View
        className="w-20 h-20 rounded-2xl items-center justify-center border-2"
        style={{
          backgroundColor,
          borderColor,
        }}
      >
        <Text className="text-3xl font-bold text-foreground">{option}</Text>
        {showCorrect && <Text className="text-xl">✓</Text>}
        {showWrong && <Text className="text-xl">✗</Text>}
      </View>
    </Pressable>
  );
});

AnswerOption.displayName = 'AnswerOption';

// 优化的反馈组件
const FeedbackSection = memo(({ 
  isCorrect, 
  currentQuestion, 
  onNextQuestion, 
  questionIndex, 
  questionsLength, 
  colors,
  isLoading 
}: any) => {
  return (
    <View className="items-center gap-6 w-full">
      {isCorrect ? (
        <View className="items-center gap-2">
          <Text className="text-6xl">🎉</Text>
          <Text className="text-xl font-bold text-success">答对了!</Text>
        </View>
      ) : (
        <View className="items-center gap-2">
          <Text className="text-6xl">🐌</Text>
          <Text className="text-xl font-bold text-error">再想想哦~</Text>
          <Text className="text-sm text-muted">
            正确答案是 {currentQuestion.answer}
          </Text>
        </View>
      )}
      
      <Pressable
        onPress={onNextQuestion}
        disabled={isLoading}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={({ pressed }) => [
          {
            transform: [{ scale: pressed && !isLoading ? 0.97 : 1 }],
            opacity: isLoading ? 0.6 : pressed ? 0.9 : 1,
          },
        ]}
      >
        <View
          className="rounded-full px-8 py-4 items-center min-w-[160px]"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-lg font-bold text-white">
            {isLoading ? '加载中...' : (questionIndex + 1 >= questionsLength ? '完成关卡' : '下一题')}
          </Text>
        </View>
      </Pressable>
    </View>
  );
});

FeedbackSection.displayName = 'FeedbackSection';

export default function GameScreen() {
  const { state, actions } = useGame();
  const params = useLocalSearchParams();
  const colors = useColors();

  const stageId = parseInt(params.stageId as string);
  const levelId = parseInt(params.levelId as string);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [answerOptions, setAnswerOptions] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // 使用ref追踪是否正在处理导航,避免重复触发
  const isNavigatingRef = useRef(false);

  // 使用useMemo优化舞台和关卡查询 - 避免每次渲染都重新计算
  const stage = useMemo(() => STAGES.find(s => s.id === stageId), [stageId]);
  const level = useMemo(() => stage?.levels.find(l => l.id === levelId), [stage, levelId]);

  // 计算进度百分比
  const progressPercentage = useMemo(() => 
    questionCount > 0 ? ((questionIndex + 1) / questionCount) * 100 : 0,
    [questionIndex, questionCount]
  );

  // Initialize questions - 仅执行一次
  useEffect(() => {
    if (stage && level && !isInitialized) {
      try {
        const generator = new QuestionGenerator();
        const maxNumber = getLevelMaxNumber(stageId, levelId);
        const generatedQuestions = generator.generateQuestions(level.questionCount, maxNumber);
        setQuestions(generatedQuestions);
        setCurrentQuestion(generatedQuestions[0]);
        setAnswerOptions(generateAnswerOptions(generatedQuestions[0].answer));
        setQuestionCount(level.questionCount);
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing questions:', error);
      }
    }
  }, [stage, level, stageId, levelId, isInitialized]);

  const handleAnswerPress = useCallback((answer: number) => {
    if (showFeedback || !currentQuestion || isTransitioning) return;

    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const correct = answer === currentQuestion.answer;
      setSelectedAnswer(answer);
      setIsCorrect(correct);
      setShowFeedback(true);

      if (correct) {
        setCorrectCount(prev => prev + 1);
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } else {
        setWrongCount(prev => prev + 1);
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
      }

      // 同步更新游戏状态 - 不使用异步避免卡顿
      try {
        actions.submitAnswer(answer).catch(err => {
          console.error('Error submitting answer:', err);
        });
      } catch (error) {
        console.error('Error in submitAnswer:', error);
      }
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }, [showFeedback, currentQuestion, isTransitioning, actions]);

  const handleNextQuestion = useCallback(() => {
    // 防止重复触发
    if (isTransitioning || isNavigatingRef.current) {
      console.warn('Already transitioning, ignoring click');
      return;
    }

    try {
      setIsTransitioning(true);
      const nextIndex = questionIndex + 1;

      if (nextIndex >= questions.length) {
        // 关卡完成 - 标记为正在导航
        isNavigatingRef.current = true;
        
        try {
          actions.completeLevel().then(() => {
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }

            // 直接导航,不使用延迟
            router.push({
              pathname: "/result",
              params: {
                correctCount: correctCount + (isCorrect ? 1 : 0),
                wrongCount: wrongCount + (!isCorrect ? 1 : 0),
                totalCount: questions.length,
                stageId,
                levelId,
              },
            });
          }).catch(err => {
            console.error('Error completing level:', err);
            isNavigatingRef.current = false;
            setIsTransitioning(false);
          });
        } catch (error) {
          console.error('Error in completeLevel:', error);
          isNavigatingRef.current = false;
          setIsTransitioning(false);
        }
      } else {
        // 移到下一题 - 直接更新状态
        setQuestionIndex(nextIndex);
        setCurrentQuestion(questions[nextIndex]);
        setAnswerOptions(generateAnswerOptions(questions[nextIndex].answer));
        setSelectedAnswer(null);
        setShowFeedback(false);
        setIsCorrect(false);
        setIsTransitioning(false);
      }
    } catch (error) {
      console.error('Error moving to next question:', error);
      setIsTransitioning(false);
    }
  }, [questionIndex, questions.length, correctCount, wrongCount, isCorrect, actions, stageId, levelId, isTransitioning]);

  const handleBack = useCallback(() => {
    // 防止在导航时点击返回
    if (isNavigatingRef.current || isTransitioning) return;

    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.back();
    } catch (error) {
      console.error('Error exiting game:', error);
      router.back();
    }
  }, [isTransitioning]);

  if (!currentQuestion || !stage || !level || !isInitialized) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-xl text-foreground">加载中...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer 
      className="p-4" 
      edges={["top", "left", "right", "bottom"]}
      containerClassName="flex-1 bg-background"
    >
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <Pressable
            onPress={handleBack}
            disabled={isTransitioning}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={({ pressed }) => [{ opacity: pressed && !isTransitioning ? 0.6 : 1 }]}
          >
            <Text className="text-3xl text-primary">✕</Text>
          </Pressable>
          <View className="flex-1 items-center">
            <Text className="text-base font-semibold text-foreground">
              {stage.name} - {level.name}
            </Text>
            <Text className="text-sm text-muted mt-1">
              题目 {questionIndex + 1} / {questionCount}
            </Text>
          </View>
          <View className="w-8" />
        </View>

        {/* Progress Bar */}
        <View className="h-2 bg-surface rounded-full mb-6">
          <View
            className="h-2 rounded-full"
            style={{
              backgroundColor: colors.primary,
              width: `${progressPercentage}%`,
            }}
          />
        </View>

        {/* Main Content */}
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          scrollEnabled={false}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={true}
          scrollEventThrottle={16}
        >
          <View className="flex-1 items-center justify-center gap-6">
            {/* Question Display */}
            <View className="bg-surface rounded-3xl p-8 w-full border border-border">
              <Text className="text-5xl font-bold text-center text-foreground">
                {currentQuestion.displayText}
              </Text>
            </View>

            {/* Snail Visual (for stage 1) */}
            {stageId === 1 && (
              <View className="flex-row flex-wrap justify-center gap-2 px-4">
                {Array.from({ length: Math.min(currentQuestion.minuend, 10) }).map((_, i) => (
                  <Text
                    key={i}
                    className="text-4xl"
                    style={{
                      opacity: i < currentQuestion.answer ? 1 : 0.3,
                    }}
                  >
                    🐌
                  </Text>
                ))}
              </View>
            )}

            {/* Answer Options */}
            <View className="w-full gap-3">
              <Text className="text-base font-semibold text-center text-muted mb-2">
                选择答案:
              </Text>
              <View className="flex-row flex-wrap justify-center gap-3">
                {answerOptions.map((option) => {
                  const isSelected = selectedAnswer === option;
                  const showCorrect = showFeedback && option === currentQuestion.answer;
                  const showWrong = showFeedback && isSelected && !isCorrect;

                  return (
                    <AnswerOption
                      key={option}
                      option={option}
                      isSelected={isSelected}
                      showCorrect={showCorrect}
                      showWrong={showWrong}
                      colors={colors}
                      onPress={() => handleAnswerPress(option)}
                      disabled={showFeedback}
                    />
                  );
                })}
              </View>
            </View>

            {/* Feedback Message and Next Button */}
            {showFeedback && (
              <FeedbackSection
                isCorrect={isCorrect}
                currentQuestion={currentQuestion}
                onNextQuestion={handleNextQuestion}
                questionIndex={questionIndex}
                questionsLength={questions.length}
                colors={colors}
                isLoading={isTransitioning}
              />
            )}
          </View>
        </ScrollView>

        {/* Score Display */}
        <View className="flex-row justify-around py-4 border-t border-border">
          <View className="items-center">
            <Text className="text-2xl font-bold text-success">{correctCount}</Text>
            <Text className="text-xs text-muted">答对</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-error">{wrongCount}</Text>
            <Text className="text-xs text-muted">答错</Text>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
