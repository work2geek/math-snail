import { Text, View, Pressable, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router, useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { STAGES } from "@/lib/game-logic";

export default function ResultScreen() {
  const { state } = useGame();
  const params = useLocalSearchParams();
  const colors = useColors();

  const correctCount = parseInt(params.correctCount as string) || 0;
  const wrongCount = parseInt(params.wrongCount as string) || 0;
  const totalCount = parseInt(params.totalCount as string) || 0;
  const stageId = parseInt(params.stageId as string) || 1;
  const levelId = parseInt(params.levelId as string) || 1;

  const correctRate = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;

  const stage = STAGES.find(s => s.id === stageId);
  const level = stage?.levels.find(l => l.id === levelId);

  const handleContinue = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/learning");
  };

  const handleHome = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/");
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 items-center justify-center gap-8">
          {/* Result Icon */}
          <View className="items-center gap-4">
            {correctRate >= 80 ? (
              <Text className="text-7xl">🎉</Text>
            ) : correctRate >= 50 ? (
              <Text className="text-7xl">😊</Text>
            ) : (
              <Text className="text-7xl">🐌</Text>
            )}
            <Text className="text-3xl font-bold text-foreground">
              {correctRate >= 80 ? "太棒了!" : correctRate >= 50 ? "不错哦!" : "继续加油!"}
            </Text>
          </View>

          {/* Score Card */}
          <View className="w-full bg-surface rounded-3xl p-6 border border-border">
            <View className="gap-4">
              {/* Level Info */}
              <View className="items-center pb-4 border-b border-border">
                <Text className="text-lg font-semibold text-foreground">
                  {stage?.name} - {level?.name}
                </Text>
              </View>

              {/* Score Details */}
              <View className="gap-3">
                <View className="flex-row justify-between items-center">
                  <Text className="text-base text-muted">答对题目</Text>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-2xl font-bold text-success">{correctCount}</Text>
                    <Text className="text-sm text-muted">/ {totalCount}</Text>
                  </View>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text className="text-base text-muted">答错题目</Text>
                  <Text className="text-2xl font-bold text-error">{wrongCount}</Text>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text className="text-base text-muted">正确率</Text>
                  <Text className="text-2xl font-bold text-primary">
                    {correctRate.toFixed(0)}%
                  </Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View className="mt-4">
                <View className="h-3 bg-border rounded-full overflow-hidden">
                  <View
                    className="h-3 rounded-full"
                    style={{
                      backgroundColor: colors.primary,
                      width: `${correctRate}%`,
                    }}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Snails Unlocked */}
          {state.userProgress.unlockedSnails.length > 0 && (
            <View className="w-full items-center gap-3">
              <Text className="text-sm font-semibold text-muted">已解锁蜗牛</Text>
              <View className="flex-row flex-wrap justify-center gap-2">
                {state.userProgress.unlockedSnails.map((snailId) => (
                  <Text key={snailId} className="text-3xl">
                    🐌
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* Achievements */}
          {state.userProgress.achievements.length > 0 && (
            <View className="w-full items-center gap-3">
              <Text className="text-sm font-semibold text-muted">获得勋章</Text>
              <View className="flex-row flex-wrap justify-center gap-2">
                {state.userProgress.achievements.map((achievement) => (
                  <Text key={achievement} className="text-2xl">
                    🏆
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View className="w-full gap-3 mt-6">
            <Pressable
              onPress={handleContinue}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View
                className="rounded-full py-4 items-center"
                style={{ backgroundColor: colors.primary }}
              >
                <Text className="text-lg font-bold text-white">继续学习</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleHome}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View
                className="rounded-full py-4 items-center border-2"
                style={{ borderColor: colors.primary }}
              >
                <Text className="text-lg font-bold" style={{ color: colors.primary }}>
                  返回主页
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
