import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert, FlatList, Pressable } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { FormInput } from "@/components/FormInput";
import { ActionButton } from "@/components/ActionButton";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { distributorStorage, voucherStorage, Distributor } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type CreateVoucherRouteProp = RouteProp<RootStackParamList, "CreateVoucher">;

export default function CreateVoucherScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<CreateVoucherRouteProp>();
  const voucherType = route.params?.type || "receipt";
  const isReceipt = voucherType === "receipt";

  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null);
  const [showDistributorPicker, setShowDistributorPicker] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDistributors();
  }, []);

  const loadDistributors = async () => {
    const data = await distributorStorage.getAll();
    setDistributors(data);
  };

  const handleSave = async () => {
    if (!selectedDistributor) {
      Alert.alert("خطأ", "يرجى اختيار العميل");
      return;
    }

    const amountValue = parseFloat(amount) || 0;
    if (amountValue <= 0) {
      Alert.alert("خطأ", "يرجى إدخال مبلغ صحيح");
      return;
    }

    setLoading(true);
    try {
      await voucherStorage.create({
        type: voucherType,
        distributorId: selectedDistributor.id,
        distributorName: selectedDistributor.name,
        amount: amountValue,
        date: new Date().toISOString(),
        description: description.trim(),
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء الحفظ");
    } finally {
      setLoading(false);
    }
  };

  const renderDistributorPicker = () => {
    if (!showDistributorPicker) return null;
    return (
      <View style={[styles.pickerOverlay]}>
        <View style={[styles.pickerContainer, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.pickerHeader}>
            <Pressable onPress={() => setShowDistributorPicker(false)}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
            <ThemedText type="h4">اختر العميل</ThemedText>
          </View>
          <FlatList
            data={distributors}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.pickerItem, { borderBottomColor: theme.border }]}
                onPress={() => {
                  setSelectedDistributor(item);
                  setShowDistributorPicker(false);
                }}
              >
                <ThemedText type="body">{item.name}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {item.phone} - الرصيد: {item.currentBalance.toLocaleString("ar-SA")}
                </ThemedText>
              </Pressable>
            )}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
      >
        <View
          style={[
            styles.typeIndicator,
            {
              backgroundColor: isReceipt ? theme.success + "20" : theme.danger + "20",
            },
          ]}
        >
          <Feather
            name={isReceipt ? "download" : "upload"}
            size={24}
            color={isReceipt ? theme.success : theme.danger}
          />
          <ThemedText
            type="h4"
            style={[
              styles.typeText,
              { color: isReceipt ? theme.success : theme.danger },
            ]}
          >
            {isReceipt ? "سند قبض" : "سند صرف"}
          </ThemedText>
        </View>

        <Pressable
          style={[
            styles.selector,
            { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
          ]}
          onPress={() => setShowDistributorPicker(true)}
        >
          <Feather name="chevron-down" size={20} color={theme.textSecondary} />
          <ThemedText type="body" style={styles.selectorText}>
            {selectedDistributor?.name || "اختر العميل"}
          </ThemedText>
        </Pressable>

        {selectedDistributor ? (
          <View
            style={[
              styles.balanceCard,
              { backgroundColor: theme.backgroundDefault },
              Shadows.sm,
            ]}
          >
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              الرصيد الحالي
            </ThemedText>
            <ThemedText
              type="h3"
              style={{
                color:
                  selectedDistributor.currentBalance > 0
                    ? theme.danger
                    : theme.success,
              }}
            >
              {selectedDistributor.currentBalance.toLocaleString("ar-SA")}
            </ThemedText>
          </View>
        ) : null}

        <FormInput
          label="المبلغ *"
          value={amount}
          onChangeText={setAmount}
          placeholder="أدخل المبلغ"
          keyboardType="numeric"
        />

        <FormInput
          label="البيان"
          value={description}
          onChangeText={setDescription}
          placeholder="أدخل وصف السند"
          multiline
          numberOfLines={3}
          style={styles.multilineInput}
        />

        <View style={styles.buttonContainer}>
          <ActionButton
            title="حفظ السند"
            icon="check"
            variant={isReceipt ? "success" : "danger"}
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

      {renderDistributorPicker()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  typeIndicator: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  typeText: {
    fontWeight: "700",
  },
  selector: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    height: Spacing.inputHeight,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  selectorText: {
    textAlign: "right",
  },
  balanceCard: {
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: Spacing.md,
  },
  buttonContainer: {
    flexDirection: "row-reverse",
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  saveButton: {
    flex: 2,
  },
  cancelButton: {
    flex: 1,
  },
  pickerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  pickerContainer: {
    width: "100%",
    maxHeight: "70%",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  pickerHeader: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  pickerItem: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    alignItems: "flex-end",
  },
});
