import { ScrollView, Text, View, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useState } from "react";

export default function AchievementsScreen() {
  const { state } = useGame();
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<'snails' | 'badges' | 'progress'>('snails');

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const handleTabPress = (tab: 'snails' | 'badges' | 'progress') => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setActiveTab(tab);
  };

  const unlockedSnails = state.achievements.snails.filter(s => s.unlocked);
  const lockedSnails = state.achievements.snails.filter(s => !s.unlocked);
  const unlockedBadges = state.achievements.badges.filter(b => b.unlocked);
  const lockedBadges = state.achievements.badges.filter(b => !b.unlocked);

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center gap-4 mb-6">
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          >
            <Text className="text-3xl text-primary">‹</Text>
          </Pressable>
          <View className="flex-1">
            <Text className="text-3xl font-bold text-foreground">成就墙</Text>
            <Text className="text-sm text-muted mt-1">查看你的收藏和成就</Text>
          </View>
        </View>

        {/* Tabs */}
        <View className="flex-row gap-2 mb-6">
          <Pressable
            onPress={() => handleTabPress('snails')}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
                flex: 1,
              },
            ]}
          >
            <View
              className="py-3 rounded-xl items-center"
              style={{
                backgroundColor: activeTab === 'snails' ? colors.primary : colors.surface,
              }}
            >
              <Text
                className="font-semibold"
                style={{
                  color: activeTab === 'snails' ? '#FFFFFF' : colors.foreground,
                }}
              >
                蜗牛收藏
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleTabPress('badges')}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
                flex: 1,
              },
            ]}
          >
            <View
              className="py-3 rounded-xl items-center"
              style={{
                backgroundColor: activeTab === 'badges' ? colors.primary : colors.surface,
              }}
            >
              <Text
                className="font-semibold"
                style={{
                  color: activeTab === 'badges' ? '#FFFFFF' : colors.foreground,
                }}
              >
                勋章墙
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleTabPress('progress')}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
                flex: 1,
              },
            ]}
          >
            <View
              className="py-3 rounded-xl items-center"
              style={{
                backgroundColor: activeTab === 'progress' ? colors.primary : colors.surface,
              }}
            >
              <Text
                className="font-semibold"
                style={{
                  color: activeTab === 'progress' ? '#FFFFFF' : colors.foreground,
                }}
              >
                学习进度
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Content */}
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
          {activeTab === 'snails' && (
            <View className="gap-6">
              {/* Unlocked Snails */}
              {unlockedSnails.length > 0 && (
                <View>
                  <Text className="text-lg font-semibold text-foreground mb-3">
                    已解锁 ({unlockedSnails.length})
                  </Text>
                  <View className="flex-row flex-wrap gap-3">
                    {unlockedSnails.map((snail) => (
                      <View
                        key={snail.snailId}
                        className="items-center gap-2"
                        style={{ width: '30%' }}
                      >
                        <View
                          className="w-24 h-24 rounded-full items-center justify-center"
                          style={{ backgroundColor: snail.color }}
                        >
                          <Text className="text-5xl">🐌</Text>
                        </View>
                        <Text className="text-sm font-semibold text-center text-foreground">
                          {snail.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Locked Snails */}
              {lockedSnails.length > 0 && (
                <View>
                  <Text className="text-lg font-semibold text-foreground mb-3">
                    未解锁 ({lockedSnails.length})
                  </Text>
                  <View className="flex-row flex-wrap gap-3">
                    {lockedSnails.map((snail) => (
                      <View
                        key={snail.snailId}
                        className="items-center gap-2"
                        style={{ width: '30%' }}
                      >
                        <View className="w-24 h-24 rounded-full items-center justify-center bg-surface border-2 border-dashed border-border">
                          <Text className="text-5xl opacity-30">🐌</Text>
                        </View>
                        <Text className="text-sm text-center text-muted">???</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <View className="bg-surface rounded-2xl p-4 border border-border mt-4">
                <Text className="text-sm text-muted text-center">
                  💡 每答对5题解锁一只新蜗牛
                </Text>
              </View>
            </View>
          )}

          {activeTab === 'badges' && (
            <View className="gap-4">
              {/* Unlocked Badges */}
              {unlockedBadges.map((badge) => (
                <View
                  key={badge.id}
                  className="bg-surface rounded-2xl p-5 border border-border"
                >
                  <View className="flex-row items-center gap-4">
                    <View
                      className="w-16 h-16 rounded-full items-center justify-center"
                      style={{ backgroundColor: colors.success + '20' }}
                    >
                      <Text className="text-4xl">{badge.icon}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-foreground">{badge.name}</Text>
                      <Text className="text-sm text-muted mt-1">{badge.description}</Text>
                    </View>
                    <Text className="text-2xl">✓</Text>
                  </View>
                </View>
              ))}

              {/* Locked Badges */}
              {lockedBadges.map((badge) => (
                <View
                  key={badge.id}
                  className="bg-surface rounded-2xl p-5 border border-dashed border-border opacity-60"
                >
                  <View className="flex-row items-center gap-4">
                    <View className="w-16 h-16 rounded-full items-center justify-center bg-muted">
                      <Text className="text-4xl opacity-30">{badge.icon}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-muted">{badge.name}</Text>
                      <Text className="text-sm text-muted mt-1">{badge.description}</Text>
                    </View>
                    <Text className="text-2xl text-muted">🔒</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'progress' && (
            <View className="gap-6">
              {/* Overall Stats */}
              <View className="bg-surface rounded-2xl p-6 border border-border">
                <Text className="text-lg font-semibold text-foreground mb-4">总体统计</Text>
                <View className="gap-4">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-base text-muted">总答题数</Text>
                    <Text className="text-2xl font-bold text-foreground">
                      {state.userProgress.reduce((sum, p) => sum + p.totalQuestions, 0)}
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-base text-muted">总答对数</Text>
                    <Text className="text-2xl font-bold text-success">
                      {state.totalCorrectAnswers}
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-base text-muted">平均正确率</Text>
                    <Text className="text-2xl font-bold text-primary">
                      {state.userProgress.length > 0
                        ? (
                            state.userProgress.reduce((sum, p) => sum + p.correctRate, 0) /
                            state.userProgress.length
                          ).toFixed(0)
                        : 0}
                      %
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-base text-muted">完成关卡</Text>
                    <Text className="text-2xl font-bold text-foreground">
                      {state.userProgress.filter(p => p.completed).length} / 9
                    </Text>
                  </View>
                </View>
              </View>

              {/* Progress by Stage */}
              <View className="gap-4">
                <Text className="text-lg font-semibold text-foreground">各阶段进度</Text>
                {[1, 2, 3].map((stageId) => {
                  const stageProgress = state.userProgress.filter(p => p.stageId === stageId);
                  const completedLevels = stageProgress.filter(p => p.completed).length;
                  const avgCorrectRate =
                    stageProgress.length > 0
                      ? stageProgress.reduce((sum, p) => sum + p.correctRate, 0) /
                        stageProgress.length
                      : 0;

                  return (
                    <View
                      key={stageId}
                      className="bg-surface rounded-2xl p-5 border border-border"
                    >
                      <Text className="text-base font-bold text-foreground mb-3">
                        阶段 {stageId}
                      </Text>
                      <View className="flex-row justify-between items-center">
                        <View className="items-center">
                          <Text className="text-xl font-bold text-primary">
                            {completedLevels} / 3
                          </Text>
                          <Text className="text-xs text-muted mt-1">完成关卡</Text>
                        </View>
                        <View className="items-center">
                          <Text className="text-xl font-bold text-primary">
                            {avgCorrectRate.toFixed(0)}%
                          </Text>
                          <Text className="text-xs text-muted mt-1">平均正确率</Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
