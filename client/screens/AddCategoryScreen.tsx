import React, { useState } from "react";
import { View, StyleSheet, Alert, Switch } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { FormInput } from "@/components/FormInput";
import { ActionButton } from "@/components/ActionButton";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { categoryStorage } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function AddCategoryScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("خطأ", "يرجى إدخال اسم الصنف");
      return;
    }

    setLoading(true);
    try {
      await categoryStorage.create({
        name: name.trim(),
        description: description.trim(),
        isActive,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء الحفظ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <FormInput
        label="اسم الصنف *"
        value={name}
        onChangeText={setName}
        placeholder="أدخل اسم الصنف"
      />

      <FormInput
        label="الوصف"
        value={description}
        onChangeText={setDescription}
        placeholder="أدخل وصف الصنف"
        multiline
        numberOfLines={3}
        style={styles.multilineInput}
      />

      <View
        style={[
          styles.switchContainer,
          { backgroundColor: theme.backgroundDefault },
        ]}
      >
        <Switch
          value={isActive}
          onValueChange={setIsActive}
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor="#FFFFFF"
        />
        <ThemedText type="body" style={styles.switchLabel}>
          نشط
        </ThemedText>
      </View>

      <View style={styles.buttonContainer}>
        <ActionButton
          title="حفظ"
          icon="check"
          onPress={handleSave}
          disabled={loading}
          style={styles.saveButton}
        />
        <ActionButton
          title="إلغاء"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        />
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  multilineInput: {
    height: 100,
    textAlignVertical: "top",
    paddingTop: Spacing.md,
  },
  switchContainer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  switchLabel: {
    textAlign: "right",
  },
  buttonContainer: {
    flexDirection: "row-reverse",
    gap: Spacing.md,
  },
  saveButton: {
    flex: 2,
  },
  cancelButton: {
    flex: 1,
  },
});
