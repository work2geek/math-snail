import { Text, View, Pressable, ScrollView, TextInput, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ParentScreen() {
  const { state } = useGame();
  const colors = useColors();
  const [passwordInput, setPasswordInput] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [savedPassword, setSavedPassword] = useState<string | null>(null);

  useEffect(() => {
    loadPassword();
  }, []);

  const loadPassword = async () => {
    try {
      const pwd = await AsyncStorage.getItem("parent_password");
      setSavedPassword(pwd);
    } catch (error) {
      console.error("Error loading password:", error);
    }
  };

  const handlePasswordCheck = () => {
    if (!savedPassword) {
      Alert.alert("提示", "请先设置家长密码");
      return;
    }

    if (passwordInput === savedPassword) {
      setIsUnlocked(true);
      setPasswordInput("");
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } else {
      Alert.alert("错误", "密码错误,请重试");
      setPasswordInput("");
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }
  };

  const handleSetPassword = () => {
    if (passwordInput.length !== 4 || !/^\d+$/.test(passwordInput)) {
      Alert.alert("错误", "密码必须是4位数字");
      return;
    }

    AsyncStorage.setItem("parent_password", passwordInput);
    setSavedPassword(passwordInput);
    setPasswordInput("");
    Alert.alert("成功", "家长密码已设置");
  };

  const handleLock = () => {
    setIsUnlocked(false);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  if (!isUnlocked) {
    return (
      <ScreenContainer className="p-6">
        <View className="flex-1 items-center justify-center gap-6">
          <Text className="text-3xl">🔒</Text>
          <Text className="text-2xl font-bold text-foreground">家长监控</Text>
          <Text className="text-sm text-muted text-center">请输入家长密码以访问学习报告</Text>

          <TextInput
            placeholder="输入4位数字密码"
            value={passwordInput}
            onChangeText={setPasswordInput}
            maxLength={4}
            keyboardType="numeric"
            secureTextEntry
            className="w-full px-4 py-3 rounded-lg border-2 text-center text-xl"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.surface,
              color: colors.foreground,
            }}
          />

          <View className="w-full gap-3">
            <Pressable
              onPress={handlePasswordCheck}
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
                <Text className="text-lg font-bold text-white">
                  {savedPassword ? "解锁" : "设置密码"}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleBack}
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
                style={{ borderColor: colors.border }}
              >
                <Text className="text-lg font-bold text-foreground">返回</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  // 已解锁,显示报告
  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-foreground">学习报告</Text>
            <Pressable
              onPress={handleLock}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-2xl">🔒</Text>
            </Pressable>
          </View>

          {/* Overall Stats */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">总体统计</Text>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">总答题数</Text>
                <Text className="text-lg font-bold text-foreground">
                  {state.userProgress.questionsAnswered}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">答对题目</Text>
                <Text className="text-lg font-bold text-success">
                  {state.userProgress.correctAnswers}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">答错题目</Text>
                <Text className="text-lg font-bold text-error">
                  {state.userProgress.wrongAnswers}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">正确率</Text>
                <Text className="text-lg font-bold text-primary">
                  {state.userProgress.questionsAnswered > 0
                    ? (
                        (state.userProgress.correctAnswers /
                          state.userProgress.questionsAnswered) *
                        100
                      ).toFixed(1)
                    : "0"}
                  %
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">总积分</Text>
                <Text className="text-lg font-bold text-primary">
                  {state.userProgress.totalScore}
                </Text>
              </View>
            </View>
          </View>

          {/* Progress */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">学习进度</Text>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">当前阶段</Text>
                <Text className="text-sm font-bold text-foreground">
                  阶段 {state.userProgress.stageId}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">当前关卡</Text>
                <Text className="text-sm font-bold text-foreground">
                  关卡 {state.userProgress.levelId}
                </Text>
              </View>
            </View>
          </View>

          {/* Achievements */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">成就</Text>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">已解锁蜗牛</Text>
                <Text className="text-sm font-bold text-foreground">
                  {state.userProgress.unlockedSnails.length}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">已获得勋章</Text>
                <Text className="text-sm font-bold text-foreground">
                  {state.userProgress.achievements.length}
                </Text>
              </View>
            </View>
          </View>

          {/* Snails */}
          {state.userProgress.unlockedSnails.length > 0 && (
            <View className="bg-surface rounded-2xl p-6 border border-border">
              <Text className="text-lg font-bold text-foreground mb-4">已解锁蜗牛</Text>
              <View className="flex-row flex-wrap gap-2">
                {state.userProgress.unlockedSnails.map((snailId) => (
                  <Text key={snailId} className="text-3xl">
                    🐌
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* Tips */}
          <View className="bg-warning bg-opacity-10 rounded-2xl p-4 border border-warning">
            <Text className="text-sm text-warning font-semibold">💡 建议</Text>
            <Text className="text-xs text-warning mt-2">
              {state.userProgress.correctAnswers > state.userProgress.wrongAnswers
                ? "孩子表现很好,继续保持!"
                : "建议多练习减法运算,特别是较大的数字。"}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
