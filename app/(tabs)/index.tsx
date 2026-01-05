import { Text, View, Pressable, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export default function HomeScreen() {
  const { state } = useGame();
  const colors = useColors();

  const handlePress = (route: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(route as any);
  };

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-2xl font-bold text-foreground">加载中...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="items-center gap-2 pt-4">
            <Text className="text-4xl font-bold text-foreground">数学小蜗牛</Text>
            <Text className="text-base text-muted text-center">
              和可爱的蜗牛一起学习减法吧！
            </Text>
          </View>

          {/* Snail Character */}
          <View className="items-center py-8">
            <View className="w-32 h-32 rounded-full items-center justify-center" style={{ backgroundColor: colors.primary }}>
              <Text className="text-7xl">🐌</Text>
            </View>
            <Text className="text-lg font-semibold text-foreground mt-4">
              已解锁 {state.userProgress.unlockedSnails.length} 只蜗牛
            </Text>
          </View>

          {/* Menu Cards */}
          <View className="gap-4">
            {/* Learning Mode */}
            <Pressable
              onPress={() => handlePress("/learning")}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-3xl p-6 shadow-sm border border-border">
                <View className="flex-row items-center gap-4">
                  <View className="w-16 h-16 rounded-2xl items-center justify-center" style={{ backgroundColor: colors.primary + '20' }}>
                    <Text className="text-4xl">📚</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-foreground">学习模式</Text>
                    <Text className="text-sm text-muted mt-1">分阶段学习减法运算</Text>
                  </View>
                  <Text className="text-2xl text-muted">›</Text>
                </View>
              </View>
            </Pressable>

            {/* Free Practice */}
            <Pressable
              onPress={() => handlePress("/practice")}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-3xl p-6 shadow-sm border border-border">
                <View className="flex-row items-center gap-4">
                  <View className="w-16 h-16 rounded-2xl items-center justify-center" style={{ backgroundColor: '#4ECDC4' + '20' }}>
                    <Text className="text-4xl">✏️</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-foreground">自由练习</Text>
                    <Text className="text-sm text-muted mt-1">随机练习减法题目</Text>
                  </View>
                  <Text className="text-2xl text-muted">›</Text>
                </View>
              </View>
            </Pressable>

            {/* Achievement Wall */}
            <Pressable
              onPress={() => handlePress("/achievements")}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-3xl p-6 shadow-sm border border-border">
                <View className="flex-row items-center gap-4">
                  <View className="w-16 h-16 rounded-2xl items-center justify-center" style={{ backgroundColor: '#FFD93D' + '20' }}>
                    <Text className="text-4xl">🏆</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-foreground">成就墙</Text>
                    <Text className="text-sm text-muted mt-1">查看蜗牛收藏和勋章</Text>
                  </View>
                  <Text className="text-2xl text-muted">›</Text>
                </View>
              </View>
            </Pressable>

            {/* Parent Control */}
            <Pressable
              onPress={() => handlePress("/parent")}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-3xl p-6 shadow-sm border border-border">
                <View className="flex-row items-center gap-4">
                  <View className="w-16 h-16 rounded-2xl items-center justify-center" style={{ backgroundColor: '#FF6B6B' + '20' }}>
                    <Text className="text-4xl">👨‍👩‍👧</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-foreground">家长监控</Text>
                    <Text className="text-sm text-muted mt-1">查看学习报告和进度</Text>
                  </View>
                  <Text className="text-2xl text-muted">›</Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* Stats */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">📊 今日统计</Text>
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-3xl font-bold text-primary">
                  {state.userProgress.questionsAnswered}
                </Text>
                <Text className="text-sm text-muted mt-1">答题数</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-success">
                  {state.userProgress.correctAnswers}
                </Text>
                <Text className="text-sm text-muted mt-1">答对</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-primary">
                  {state.userProgress.achievements.length}
                </Text>
                <Text className="text-sm text-muted mt-1">获得勋章</Text>
              </View>
            </View>
          </View>

          {/* Tips */}
          <View className="bg-warning bg-opacity-10 rounded-2xl p-4 border border-warning">
            <Text className="text-sm text-warning font-semibold">💡 小提示</Text>
            <Text className="text-xs text-warning mt-2">
              每天坚持练习,可以解锁更多蜗牛和勋章哦！
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
