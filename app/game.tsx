import { Text, View, Pressable, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router, useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useEffect, useState, useCallback } from "react";
import { QuestionGenerator, getLevelMaxNumber, generateAnswerOptions, STAGES } from "@/lib/game-logic";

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

  const stage = STAGES.find(s => s.id === stageId);
  const level = stage?.levels.find(l => l.id === levelId);

  // Initialize questions
  useEffect(() => {
    if (stage && level && !isInitialized) {
      try {
        const generator = new QuestionGenerator();
        const maxNumber = getLevelMaxNumber(stageId, levelId);
        const generatedQuestions = generator.generateQuestions(level.questionCount, maxNumber);
        setQuestions(generatedQuestions);
        setCurrentQuestion(generatedQuestions[0]);
        setAnswerOptions(generateAnswerOptions(generatedQuestions[0].answer));
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing questions:', error);
      }
    }
  }, [stage, level, stageId, levelId, isInitialized]);

  const handleAnswerPress = useCallback(async (answer: number) => {
    if (showFeedback || !currentQuestion) return;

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

      // Update game state
      await actions.submitAnswer(answer);
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }, [showFeedback, currentQuestion, actions]);

  const handleNextQuestion = useCallback(async () => {
    try {
      const nextIndex = questionIndex + 1;

      if (nextIndex >= questions.length) {
        // Level completed
        await actions.completeLevel();
        
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        // Navigate to result screen
        setTimeout(() => {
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
        }, 300);
      } else {
        // Move to next question
        setQuestionIndex(nextIndex);
        setCurrentQuestion(questions[nextIndex]);
        setAnswerOptions(generateAnswerOptions(questions[nextIndex].answer));
        setSelectedAnswer(null);
        setShowFeedback(false);
        setIsCorrect(false);
      }
    } catch (error) {
      console.error('Error moving to next question:', error);
    }
  }, [questionIndex, questions.length, correctCount, wrongCount, isCorrect, actions, stageId, levelId]);

  const handleExit = useCallback(() => {
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.back();
    } catch (error) {
      console.error('Error exiting game:', error);
      router.back();
    }
  }, []);

  if (!currentQuestion || !stage || !level || !isInitialized) {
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
        <View className="flex-row items-center justify-between mb-6">
          <Pressable
            onPress={handleExit}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          >
            <Text className="text-3xl text-primary">✕</Text>
          </Pressable>
          <View className="flex-1 items-center">
            <Text className="text-base font-semibold text-foreground">
              {stage.name} - {level.name}
            </Text>
            <Text className="text-sm text-muted mt-1">
              题目 {questionIndex + 1} / {questions.length}
            </Text>
          </View>
          <View className="w-8" />
        </View>

        {/* Progress Bar */}
        <View className="h-2 bg-surface rounded-full mb-8">
          <View
            className="h-2 rounded-full"
            style={{
              backgroundColor: colors.primary,
              width: `${((questionIndex + 1) / questions.length) * 100}%`,
            }}
          />
        </View>

        {/* Main Content */}
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          scrollEnabled={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 items-center justify-center gap-8">
            {/* Question Display */}
            <View className="bg-surface rounded-3xl p-8 w-full border border-border">
              <Text className="text-5xl font-bold text-center text-foreground">
                {currentQuestion.displayText}
              </Text>
            </View>

            {/* Snail Visual (for stage 1) */}
            {stageId === 1 && (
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
                    <Pressable
                      key={option}
                      onPress={() => handleAnswerPress(option)}
                      disabled={showFeedback}
                      hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
                      style={({ pressed }) => [
                        {
                          transform: [{ scale: pressed && !showFeedback ? 0.95 : 1 }],
                          opacity: showFeedback && !showCorrect && !showWrong ? 0.5 : 1,
                        },
                      ]}
                    >
                      <View
                        className="w-20 h-20 rounded-2xl items-center justify-center border-2"
                        style={{
                          backgroundColor: showCorrect
                            ? colors.success + '20'
                            : showWrong
                            ? colors.error + '20'
                            : colors.surface,
                          borderColor: showCorrect
                            ? colors.success
                            : showWrong
                            ? colors.error
                            : isSelected
                            ? colors.primary
                            : colors.border,
                        }}
                      >
                        <Text className="text-3xl font-bold text-foreground">{option}</Text>
                        {showCorrect && <Text className="text-xl">✓</Text>}
                        {showWrong && <Text className="text-xl">✗</Text>}
                      </View>
                    </Pressable>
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
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={({ pressed }) => [
                    {
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                >
                  <View
                    className="rounded-full px-8 py-4 items-center min-w-[160px]"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Text className="text-lg font-bold text-white">
                      {questionIndex + 1 >= questions.length ? '完成关卡' : '下一题'}
                    </Text>
                  </View>
                </Pressable>
              </View>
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
