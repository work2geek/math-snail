import { Text, View, Pressable, ScrollView } from "react-native";
import { memo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useState, useEffect, useCallback, useMemo } from "react";
import { performanceUtils } from "@/lib/performance-config";
import { QuestionGenerator, generateAnswerOptions } from "@/lib/game-logic";
import { router } from "expo-router";

// 优化的答案选项组件
const AnswerOption = memo(({ 
  option, 
  isSelected, 
  showCorrect, 
  showWrong, 
  colors, 
  onPress, 
  disabled 
}: any) => {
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
      style={({ pressed }) => [{
        transform: [{ scale: pressed && !disabled ? 0.95 : 1 }],
        opacity: disabled && !showCorrect && !showWrong ? 0.5 : 1,
      }]}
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

export default function PracticeScreen() {
  const colors = useColors();
  const [generator] = useState(() => new QuestionGenerator());
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [answerOptions, setAnswerOptions] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Initialize first question
  useEffect(() => {
    if (!isInitialized) {
      try {
        const question = generator.generateQuestion(10);
        setCurrentQuestion(question);
        setAnswerOptions(generateAnswerOptions(question.answer));
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing question:', error);
      }
    }
  }, [isInitialized, generator]);

  const generateNewQuestion = useCallback(() => {
    try {
      const question = generator.generateQuestion(10);
      setCurrentQuestion(question);
      setAnswerOptions(generateAnswerOptions(question.answer));
      setSelectedAnswer(null);
      setShowFeedback(false);
      setIsCorrect(false);
    } catch (error) {
      console.error('Error generating new question:', error);
    }
  }, [generator]);

  const handleAnswerPress = useCallback((answer: number) => {
    if (showFeedback || !currentQuestion) return;

    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const correct = answer === currentQuestion.answer;
      setSelectedAnswer(answer);
      setIsCorrect(correct);
      setShowFeedback(true);
      setTotalCount(prev => prev + 1);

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
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }, [showFeedback, currentQuestion]);

  const handleNextQuestion = useCallback(() => {
    if (isTransitioning) return;
    
    try {
      setIsTransitioning(true);
      generateNewQuestion();
      setIsTransitioning(false);
    } catch (error) {
      console.error('Error moving to next question:', error);
      setIsTransitioning(false);
    }
  }, [isTransitioning]);

  const handleBack = useCallback(() => {
    if (isTransitioning) return;
    
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.back();
    } catch (error) {
      console.error('Error exiting practice:', error);
      router.back();
    }
  }, [isTransitioning]);

  const correctRate = useMemo(() => 
    totalCount > 0 ? (correctCount / totalCount) * 100 : 0,
    [correctCount, totalCount]
  );

  if (!currentQuestion || !isInitialized) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-xl text-foreground">加载中...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-6" edges={["top", "left", "right", "bottom"]}>
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">      <Pressable
        onPress={handleBack}
        disabled={isTransitioning}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={({ pressed }) => [{ opacity: pressed && !isTransitioning ? 0.6 : 1 }]}
      >
        <Text className="text-3xl text-primary">✕</Text>
      </Pressable>        <View className="flex-1 items-center">
            <Text className="text-xl font-bold text-foreground">自由练习</Text>
            <Text className="text-sm text-muted mt-1">随机减法练习</Text>
          </View>
          <View className="w-8" />
        </View>

        {/* Stats Bar */}
        <View className="bg-surface rounded-2xl p-4 mb-6 border border-border">
          <View className="flex-row justify-around">
            <View className="items-center">
              <Text className="text-2xl font-bold text-primary">
                {correctRate.toFixed(0)}%
              </Text>
              <Text className="text-xs text-muted mt-1">正确率</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-success">{correctCount}</Text>
              <Text className="text-xs text-muted mt-1">答对</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-error">{wrongCount}</Text>
              <Text className="text-xs text-muted mt-1">答错</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-foreground">{totalCount}</Text>
              <Text className="text-xs text-muted mt-1">总计</Text>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          scrollEnabled={false}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={true}
          scrollEventThrottle={16}
        >
          <View className="flex-1 items-center justify-center gap-8">
            {/* Question Display */}
            <View className="bg-surface rounded-3xl p-8 w-full border border-border">
              <Text className="text-5xl font-bold text-center text-foreground">
                {currentQuestion.displayText}
              </Text>
            </View>

            {/* Snail Visual */}
            <View className="flex-row flex-wrap justify-center gap-2 px-4">
              {Array.from({ length: currentQuestion.minuend }).map((_, i) => (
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
                
                {/* Next Button */}
                <Pressable
        onPress={handleNextQuestion}
        disabled={showFeedback || isTransitioning}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={({ pressed }) => [
          {
            transform: [{ scale: pressed && !showFeedback && !isTransitioning ? 0.97 : 1 }],
            opacity: isTransitioning ? 0.6 : pressed ? 0.9 : 1,
          },
        ]}
      >
        <View
          className="rounded-full px-8 py-4 items-center min-w-[160px]"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-lg font-bold text-white">
            {isTransitioning ? '加载中...' : '下一题'}
          </Text>
        </View>
      </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
