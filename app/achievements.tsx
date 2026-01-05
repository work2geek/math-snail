import { Text, View, Pressable, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export default function AchievementsScreen() {
  const { state } = useGame();
  const colors = useColors();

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
              <Text className="text-3xl font-bold text-foreground">成就墙</Text>
              <Text className="text-sm text-muted mt-1">查看解锁的蜗牛和勋章</Text>
            </View>
          </View>

          {/* Snails Collection */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">🐌 蜗牛收藏</Text>
            <View className="gap-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-base text-muted">已解锁蜗牛</Text>
                <Text className="text-2xl font-bold text-primary">
                  {state.userProgress.unlockedSnails.length}
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2 mt-2">
                {state.userProgress.unlockedSnails.map((snailId) => (
                  <View
                    key={snailId}
                    className="w-16 h-16 rounded-2xl items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <Text className="text-3xl">🐌</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Badges */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">🏆 勋章</Text>
            <View className="gap-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-base text-muted">已获得勋章</Text>
                <Text className="text-2xl font-bold text-primary">
                  {state.userProgress.achievements.length}
                </Text>
              </View>
              {state.userProgress.achievements.length > 0 ? (
                <View className="flex-row flex-wrap gap-2 mt-2">
                  {state.userProgress.achievements.map((achievement) => (
                    <View
                      key={achievement}
                      className="w-16 h-16 rounded-2xl items-center justify-center"
                      style={{ backgroundColor: colors.warning + "20" }}
                    >
                      <Text className="text-3xl">🏆</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="text-sm text-muted mt-2">暂无勋章,继续加油!</Text>
              )}
            </View>
          </View>

          {/* Stats */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">📊 统计数据</Text>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">总答题数</Text>
                <Text className="text-base font-bold text-foreground">
                  {state.userProgress.questionsAnswered}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">答对题目</Text>
                <Text className="text-base font-bold text-success">
                  {state.userProgress.correctAnswers}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">答错题目</Text>
                <Text className="text-base font-bold text-error">
                  {state.userProgress.wrongAnswers}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">正确率</Text>
                <Text className="text-base font-bold text-primary">
                  {state.userProgress.questionsAnswered > 0
                    ? (
                        (state.userProgress.correctAnswers /
                          state.userProgress.questionsAnswered) *
                        100
                      ).toFixed(1)
                    : 0}
                  %
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">总积分</Text>
                <Text className="text-base font-bold text-primary">
                  {state.userProgress.totalScore}
                </Text>
              </View>
            </View>
          </View>

          {/* Progress */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">📈 学习进度</Text>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">当前阶段</Text>
                <Text className="text-base font-bold text-foreground">
                  阶段 {state.userProgress.stageId}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-base text-muted">当前关卡</Text>
                <Text className="text-base font-bold text-foreground">
                  关卡 {state.userProgress.levelId}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
