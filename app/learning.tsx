import { ScrollView, Text, View, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { STAGES } from "@/lib/game-logic";

export default function LearningScreen() {
  const { state } = useGame();
  const colors = useColors();

  const handleLevelPress = (stageId: number, levelId: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push({
      pathname: "/game",
      params: { stageId, levelId },
    });
  };

  const getLevelProgress = (stageId: number, levelId: number) => {
    const progress = state.userProgress.find(
      p => p.stageId === stageId && p.levelId === levelId
    );
    return progress;
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-4">
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
            >
              <Text className="text-3xl text-primary">‹</Text>
            </Pressable>
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground">学习模式</Text>
              <Text className="text-sm text-muted mt-1">选择关卡开始学习</Text>
            </View>
          </View>

          {/* Stages */}
          {STAGES.map((stage) => (
            <View key={stage.id} className="gap-3">
              {/* Stage Header */}
              <View className="bg-primary rounded-2xl p-4">
                <Text className="text-xl font-bold text-white">{stage.name}</Text>
                <Text className="text-sm text-white mt-1 opacity-90">{stage.description}</Text>
              </View>

              {/* Levels */}
              <View className="gap-3">
                {stage.levels.map((level) => {
                  const progress = getLevelProgress(stage.id, level.id);
                  const isCompleted = progress?.completed || false;
                  const correctRate = progress?.correctRate || 0;

                  return (
                    <Pressable
                      key={level.id}
                      onPress={() => handleLevelPress(stage.id, level.id)}
                      style={({ pressed }) => [
                        {
                          transform: [{ scale: pressed ? 0.97 : 1 }],
                          opacity: pressed ? 0.9 : 1,
                        },
                      ]}
                    >
                      <View className="bg-surface rounded-2xl p-5 border border-border">
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <View className="flex-row items-center gap-2">
                              <Text className="text-lg font-bold text-foreground">
                                {level.name}
                              </Text>
                              {isCompleted && <Text className="text-2xl">✓</Text>}
                            </View>
                            <Text className="text-sm text-muted mt-1">{level.description}</Text>
                            <Text className="text-xs text-muted mt-1">
                              {level.questionCount} 道题目
                            </Text>
                            {progress && (
                              <Text className="text-xs text-success mt-1">
                                正确率: {correctRate.toFixed(0)}%
                              </Text>
                            )}
                          </View>
                          <View className="items-center">
                            {isCompleted ? (
                              <View
                                className="w-16 h-16 rounded-full items-center justify-center"
                                style={{ backgroundColor: colors.success + '20' }}
                              >
                                <Text className="text-3xl">🌟</Text>
                              </View>
                            ) : (
                              <View
                                className="w-16 h-16 rounded-full items-center justify-center"
                                style={{ backgroundColor: colors.primary + '20' }}
                              >
                                <Text className="text-3xl">🐌</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          {/* Progress Summary */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-3">学习进度</Text>
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-2xl font-bold text-primary">
                  {state.userProgress.filter(p => p.completed).length} / 9
                </Text>
                <Text className="text-xs text-muted mt-1">完成关卡</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-primary">
                  {state.userProgress.length > 0
                    ? (
                        state.userProgress.reduce((sum, p) => sum + p.correctRate, 0) /
                        state.userProgress.length
                      ).toFixed(0)
                    : 0}
                  %
                </Text>
                <Text className="text-xs text-muted mt-1">平均正确率</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
