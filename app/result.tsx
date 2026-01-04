import { Text, View, Pressable } from "react-native";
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

  const correctCount = parseInt(params.correctCount as string);
  const wrongCount = parseInt(params.wrongCount as string);
  const totalCount = parseInt(params.totalCount as string);
  const stageId = parseInt(params.stageId as string);
  const levelId = parseInt(params.levelId as string);

  const correctRate = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;

  const stage = STAGES.find(s => s.id === stageId);
  const level = stage?.levels.find(l => l.id === levelId);

  // Check if unlocked new snail
  const newlyUnlockedSnails = state.achievements.snails.filter(
    s => s.unlocked && s.unlockedAt && Date.now() - s.unlockedAt < 5000
  );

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
      <View className="flex-1 items-center justify-center gap-8">
        {/* Result Icon */}
        <View className="items-center gap-4">
          {correctRate >= 80 ? (
            <>
              <Text className="text-8xl">🎉</Text>
              <Text className="text-3xl font-bold text-success">太棒了!</Text>
            </>
          ) : correctRate >= 60 ? (
            <>
              <Text className="text-8xl">👍</Text>
              <Text className="text-3xl font-bold text-primary">不错哦!</Text>
            </>
          ) : (
            <>
              <Text className="text-8xl">💪</Text>
              <Text className="text-3xl font-bold text-foreground">继续加油!</Text>
            </>
          )}
        </View>

        {/* Level Info */}
        {stage && level && (
          <View className="items-center">
            <Text className="text-lg font-semibold text-foreground">
              {stage.name}
            </Text>
            <Text className="text-base text-muted mt-1">{level.name}</Text>
          </View>
        )}

        {/* Score Card */}
        <View className="bg-surface rounded-3xl p-8 w-full border border-border">
          <View className="items-center gap-6">
            <View className="items-center">
              <Text className="text-6xl font-bold text-primary">
                {correctRate.toFixed(0)}%
              </Text>
              <Text className="text-base text-muted mt-2">正确率</Text>
            </View>

            <View className="w-full h-px bg-border" />

            <View className="flex-row justify-around w-full">
              <View className="items-center">
                <Text className="text-3xl font-bold text-success">{correctCount}</Text>
                <Text className="text-sm text-muted mt-1">答对</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-error">{wrongCount}</Text>
                <Text className="text-sm text-muted mt-1">答错</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-foreground">{totalCount}</Text>
                <Text className="text-sm text-muted mt-1">总计</Text>
              </View>
            </View>
          </View>
        </View>

        {/* New Snail Unlocked */}
        {newlyUnlockedSnails.length > 0 && (
          <View className="bg-surface rounded-3xl p-6 w-full border border-border">
            <View className="items-center gap-3">
              <Text className="text-2xl">🎁</Text>
              <Text className="text-lg font-bold text-foreground">解锁新蜗牛!</Text>
              <View className="flex-row gap-2">
                {newlyUnlockedSnails.map((snail) => (
                  <View
                    key={snail.snailId}
                    className="w-16 h-16 rounded-full items-center justify-center"
                    style={{ backgroundColor: snail.color }}
                  >
                    <Text className="text-3xl">🐌</Text>
                  </View>
                ))}
              </View>
              <Text className="text-sm text-muted text-center">
                {newlyUnlockedSnails.map(s => s.name).join('、')}
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View className="w-full gap-3 mt-4">
          <Pressable
            onPress={handleContinue}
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
            style={({ pressed }) => [
              {
                transform: [{ scale: pressed ? 0.97 : 1 }],
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View className="rounded-full py-4 items-center border-2 border-border bg-surface">
              <Text className="text-lg font-bold text-foreground">返回首页</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}
