import { ScrollView, Text, View, Pressable, TextInput, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";

export default function ParentScreen() {
  const { state, actions } = useGame();
  const colors = useColors();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [hasPassword, setHasPassword] = useState(false);
  const [isSettingPassword, setIsSettingPassword] = useState(false);

  useEffect(() => {
    checkPassword();
  }, []);

  const checkPassword = async () => {
    const storedPassword = await storage.getParentPassword();
    setHasPassword(!!storedPassword);
    if (!storedPassword) {
      setIsSettingPassword(true);
    }
  };

  const handleSetPassword = async () => {
    if (password.length !== 4 || !/^\d+$/.test(password)) {
      if (Platform.OS === "web") {
        alert("请输入4位数字密码");
      } else {
        Alert.alert("提示", "请输入4位数字密码");
      }
      return;
    }

    await storage.setParentPassword(password);
    setHasPassword(true);
    setIsSettingPassword(false);
    setIsAuthenticated(true);
    setPassword("");

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleLogin = async () => {
    const isValid = await storage.verifyParentPassword(password);
    
    if (isValid) {
      setIsAuthenticated(true);
      setPassword("");
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } else {
      if (Platform.OS === "web") {
        alert("密码错误");
      } else {
        Alert.alert("错误", "密码错误,请重试");
      }
      setPassword("");
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }
  };

  const handleReset = async () => {
    const confirm = Platform.OS === "web" 
      ? window.confirm("确定要重置所有数据吗?此操作不可恢复!")
      : true;

    if (confirm && Platform.OS !== "web") {
      Alert.alert(
        "确认重置",
        "确定要重置所有数据吗?此操作不可恢复!",
        [
          { text: "取消", style: "cancel" },
          {
            text: "确定",
            style: "destructive",
            onPress: async () => {
              await actions.resetGame();
              setIsAuthenticated(false);
              setHasPassword(false);
              setIsSettingPassword(true);
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
            },
          },
        ]
      );
    } else if (confirm && Platform.OS === "web") {
      await actions.resetGame();
      setIsAuthenticated(false);
      setHasPassword(false);
      setIsSettingPassword(true);
    }
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  // Password setup/login screen
  if (!isAuthenticated) {
    return (
      <ScreenContainer className="p-6">
        <View className="flex-1 items-center justify-center gap-8">
          <View className="items-center gap-2">
            <Text className="text-6xl">👨‍👩‍👧</Text>
            <Text className="text-2xl font-bold text-foreground">
              {isSettingPassword ? "设置家长密码" : "家长监控"}
            </Text>
            <Text className="text-sm text-muted text-center mt-2">
              {isSettingPassword
                ? "请设置4位数字密码保护家长功能"
                : "请输入家长密码"}
            </Text>
          </View>

          <View className="w-full max-w-sm gap-4">
            <TextInput
              className="bg-surface rounded-2xl p-4 text-center text-2xl font-bold text-foreground border border-border"
              placeholder="输入4位数字"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
            />

            <Pressable
              onPress={isSettingPassword ? handleSetPassword : handleLogin}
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
                  {isSettingPassword ? "设置密码" : "确认"}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="rounded-full py-4 items-center border-2 border-border bg-surface">
                <Text className="text-lg font-bold text-foreground">返回</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  // Dashboard screen
  const totalQuestions = state.userProgress.reduce((sum, p) => sum + p.totalQuestions, 0);
  const avgCorrectRate =
    state.userProgress.length > 0
      ? state.userProgress.reduce((sum, p) => sum + p.correctRate, 0) / state.userProgress.length
      : 0;

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-4">
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-3xl text-primary">‹</Text>
            </Pressable>
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground">家长监控</Text>
              <Text className="text-sm text-muted mt-1">学习报告和设置</Text>
            </View>
          </View>

          {/* Overall Stats */}
          <View className="bg-surface rounded-2xl p-6 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-4">学习概况</Text>
            <View className="gap-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-base text-muted">总练习题数</Text>
                <Text className="text-2xl font-bold text-foreground">{totalQuestions}</Text>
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
                  {avgCorrectRate.toFixed(0)}%
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-base text-muted">完成关卡</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {state.userProgress.filter(p => p.completed).length} / 9
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-base text-muted">解锁蜗牛</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {state.achievements.snails.filter(s => s.unlocked).length} / 6
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-base text-muted">获得勋章</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {state.achievements.badges.filter(b => b.unlocked).length} / 5
                </Text>
              </View>
            </View>
          </View>

          {/* Stage Progress */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">各阶段表现</Text>
            {[1, 2, 3].map((stageId) => {
              const stageProgress = state.userProgress.filter(p => p.stageId === stageId);
              const completedLevels = stageProgress.filter(p => p.completed).length;
              const totalQuestions = stageProgress.reduce((sum, p) => sum + p.totalQuestions, 0);
              const correctAnswers = stageProgress.reduce((sum, p) => sum + p.correctAnswers, 0);
              const avgCorrectRate =
                stageProgress.length > 0
                  ? stageProgress.reduce((sum, p) => sum + p.correctRate, 0) / stageProgress.length
                  : 0;

              return (
                <View key={stageId} className="bg-surface rounded-2xl p-5 border border-border">
                  <Text className="text-base font-bold text-foreground mb-3">
                    阶段 {stageId}
                  </Text>
                  <View className="gap-2">
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-muted">完成关卡</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {completedLevels} / 3
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-muted">练习题数</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {totalQuestions}
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-muted">答对数</Text>
                      <Text className="text-sm font-semibold text-success">
                        {correctAnswers}
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-muted">正确率</Text>
                      <Text className="text-sm font-semibold text-primary">
                        {avgCorrectRate.toFixed(0)}%
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Settings */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">设置</Text>

            <Pressable
              onPress={handleReset}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-error">
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-base font-bold text-error">重置所有数据</Text>
                    <Text className="text-sm text-muted mt-1">清除所有学习记录和进度</Text>
                  </View>
                  <Text className="text-2xl">⚠️</Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* Tips */}
          <View className="bg-surface rounded-2xl p-5 border border-border">
            <Text className="text-base font-semibold text-foreground mb-2">💡 学习建议</Text>
            <Text className="text-sm text-muted leading-relaxed">
              • 建议每天练习15-20分钟{'\n'}
              • 鼓励孩子完成所有关卡{'\n'}
              • 关注错题集,针对性练习{'\n'}
              • 及时表扬孩子的进步
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
