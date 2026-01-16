import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { FormInput } from "@/components/FormInput";
import { ActionButton } from "@/components/ActionButton";
import { MenuCard } from "@/components/MenuCard";
import { SectionHeader } from "@/components/SectionHeader";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { settingsStorage } from "@/lib/storage";

export default function SettingsScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("خطأ", "يرجى ملء جميع الحقول");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("خطأ", "كلمة المرور الجديدة غير متطابقة");
      return;
    }

    if (newPassword.length < 4) {
      Alert.alert("خطأ", "كلمة المرور يجب أن تكون 4 أحرف على الأقل");
      return;
    }

    setLoading(true);
    try {
      const savedPassword = await settingsStorage.getPassword();
      if (currentPassword !== savedPassword) {
        Alert.alert("خطأ", "كلمة المرور الحالية غير صحيحة");
        setLoading(false);
        return;
      }

      await settingsStorage.setPassword(newPassword);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("نجاح", "تم تغيير كلمة المرور بنجاح");
      setShowPasswordChange(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء تغيير كلمة المرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
      }}
    >
      <SectionHeader title="الأمان" />
      <View style={styles.section}>
        <MenuCard
          title="تغيير كلمة المرور"
          subtitle="تحديث كلمة مرور الدخول"
          icon="lock"
          iconColor={theme.primary}
          onPress={() => setShowPasswordChange(!showPasswordChange)}
        />
      </View>

      {showPasswordChange ? (
        <View
          style={[
            styles.passwordSection,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <ThemedText type="h4" style={styles.passwordTitle}>
            تغيير كلمة المرور
          </ThemedText>

          <FormInput
            label="كلمة المرور الحالية"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="أدخل كلمة المرور الحالية"
            secureTextEntry
          />

          <FormInput
            label="كلمة المرور الجديدة"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="أدخل كلمة المرور الجديدة"
            secureTextEntry
          />

          <FormInput
            label="تأكيد كلمة المرور"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="أعد إدخال كلمة المرور الجديدة"
            secureTextEntry
          />

          <View style={styles.buttonRow}>
            <ActionButton
              title="حفظ"
              icon="check"
              onPress={handleChangePassword}
              disabled={loading}
              style={styles.saveButton}
            />
            <ActionButton
              title="إلغاء"
              variant="secondary"
              onPress={() => {
                setShowPasswordChange(false);
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
              }}
              style={styles.cancelButton}
            />
          </View>
        </View>
      ) : null}

      <SectionHeader title="معلومات التطبيق" />
      <View style={styles.section}>
        <View
          style={[
            styles.infoCard,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <View style={styles.infoRow}>
            <ThemedText type="body">1.0.0</ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              الإصدار
            </ThemedText>
          </View>
          <View style={[styles.infoRow, { borderTopColor: theme.border }]}>
            <ThemedText type="body">نظام الموزعين</ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              اسم التطبيق
            </ThemedText>
          </View>
        </View>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  passwordSection: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
  },
  passwordTitle: {
    textAlign: "right",
    marginBottom: Spacing.lg,
  },
  buttonRow: {
    flexDirection: "row-reverse",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  saveButton: {
    flex: 2,
  },
  cancelButton: {
    flex: 1,
  },
  infoCard: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "transparent",
  },
});
