import { Text, View, Pressable, ScrollView } from "react-native";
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

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const isLevelUnlocked = (stageId: number, levelId: number) => {
    // 当前阶段和关卡之前的都已解锁
    if (stageId < state.userProgress.stageId) return true;
    if (stageId === state.userProgress.stageId && levelId <= state.userProgress.levelId) return true;
    return false;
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
                  const unlocked = isLevelUnlocked(stage.id, level.id);
                  const isCurrentLevel =
                    stage.id === state.userProgress.stageId &&
                    level.id === state.userProgress.levelId;

                  return (
                    <Pressable
                      key={level.id}
                      onPress={() => unlocked && handleLevelPress(stage.id, level.id)}
                      disabled={!unlocked}
                      style={({ pressed }) => [
                        {
                          transform: [{ scale: pressed && unlocked ? 0.97 : 1 }],
                          opacity: unlocked ? 1 : 0.5,
                        },
                      ]}
                    >
                      <View
                        className="rounded-2xl p-4 border-2"
                        style={{
                          backgroundColor: isCurrentLevel ? colors.primary + "20" : colors.surface,
                          borderColor: isCurrentLevel ? colors.primary : colors.border,
                        }}
                      >
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <Text className="text-lg font-bold text-foreground">
                              {level.name}
                            </Text>
                            <Text className="text-sm text-muted mt-1">{level.description}</Text>
                          </View>
                          <View className="items-center gap-1">
                            {unlocked ? (
                              <Text className="text-2xl">
                                {isCurrentLevel ? "▶" : "✓"}
                              </Text>
                            ) : (
                              <Text className="text-2xl">🔒</Text>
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
          <View className="bg-surface rounded-2xl p-6 border border-border mt-4">
            <Text className="text-lg font-bold text-foreground mb-4">学习进度</Text>
            <View className="flex-row justify-between gap-4">
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-primary">
                  {state.userProgress.stageId}
                </Text>
                <Text className="text-xs text-muted mt-1">当前阶段</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-success">
                  {state.userProgress.correctAnswers}
                </Text>
                <Text className="text-xs text-muted mt-1">答对题目</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-primary">
                  {state.userProgress.questionsAnswered > 0
                    ? (
                        (state.userProgress.correctAnswers /
                          state.userProgress.questionsAnswered) *
                        100
                      ).toFixed(0)
                    : 0}
                  %
                </Text>
                <Text className="text-xs text-muted mt-1">正确率</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
