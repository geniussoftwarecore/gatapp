import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert, FlatList, Pressable } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { FormInput } from "@/components/FormInput";
import { ActionButton } from "@/components/ActionButton";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import {
  distributorStorage,
  categoryStorage,
  invoiceStorage,
  Distributor,
  Category,
  InvoiceItem,
} from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CreateInvoiceScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null);
  const [showDistributorPicker, setShowDistributorPicker] = useState(false);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const [newItemCategory, setNewItemCategory] = useState<Category | null>(null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [newItemQty, setNewItemQty] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [dists, cats] = await Promise.all([
      distributorStorage.getAll(),
      categoryStorage.getAll(),
    ]);
    setDistributors(dists);
    setCategories(cats.filter((c) => c.isActive));
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + item.total, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = parseFloat(discount) || 0;
    return subtotal - discountAmount;
  };

  const addItem = () => {
    if (!newItemCategory) {
      Alert.alert("خطأ", "يرجى اختيار الصنف");
      return;
    }
    const qty = parseFloat(newItemQty) || 0;
    const price = parseFloat(newItemPrice) || 0;
    if (qty <= 0 || price <= 0) {
      Alert.alert("خطأ", "يرجى إدخال الكمية والسعر");
      return;
    }

    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      categoryId: newItemCategory.id,
      categoryName: newItemCategory.name,
      quantity: qty,
      unitPrice: price,
      total: qty * price,
    };

    setItems([...items, newItem]);
    setNewItemCategory(null);
    setNewItemQty("");
    setNewItemPrice("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSave = async () => {
    if (!selectedDistributor) {
      Alert.alert("خطأ", "يرجى اختيار العميل");
      return;
    }
    if (items.length === 0) {
      Alert.alert("خطأ", "يرجى إضافة عنصر واحد على الأقل");
      return;
    }

    setLoading(true);
    try {
      await invoiceStorage.create({
        distributorId: selectedDistributor.id,
        distributorName: selectedDistributor.name,
        date: new Date().toISOString(),
        items,
        subtotal: calculateSubtotal(),
        discount: parseFloat(discount) || 0,
        total: calculateTotal(),
        notes: notes.trim(),
        isPaid: false,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء الحفظ");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("ar-SA");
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
                  {item.phone}
                </ThemedText>
              </Pressable>
            )}
          />
        </View>
      </View>
    );
  };

  const renderCategoryPicker = () => {
    if (!showCategoryPicker) return null;
    return (
      <View style={[styles.pickerOverlay]}>
        <View style={[styles.pickerContainer, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.pickerHeader}>
            <Pressable onPress={() => setShowCategoryPicker(false)}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
            <ThemedText type="h4">اختر الصنف</ThemedText>
          </View>
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.pickerItem, { borderBottomColor: theme.border }]}
                onPress={() => {
                  setNewItemCategory(item);
                  setShowCategoryPicker(false);
                }}
              >
                <ThemedText type="body">{item.name}</ThemedText>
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

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            إضافة صنف
          </ThemedText>

          <Pressable
            style={[
              styles.selector,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
            ]}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Feather name="chevron-down" size={20} color={theme.textSecondary} />
            <ThemedText type="body" style={styles.selectorText}>
              {newItemCategory?.name || "اختر الصنف"}
            </ThemedText>
          </Pressable>

          <View style={styles.itemInputRow}>
            <View style={styles.itemInputHalf}>
              <FormInput
                label="السعر"
                value={newItemPrice}
                onChangeText={setNewItemPrice}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.itemInputHalf}>
              <FormInput
                label="الكمية"
                value={newItemQty}
                onChangeText={setNewItemQty}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>

          <ActionButton
            title="إضافة"
            icon="plus"
            onPress={addItem}
            variant="success"
            compact
          />
        </View>

        {items.length > 0 ? (
          <View style={[styles.section, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              العناصر ({items.length})
            </ThemedText>
            {items.map((item) => (
              <View
                key={item.id}
                style={[styles.itemRow, { borderBottomColor: theme.border }]}
              >
                <Pressable onPress={() => removeItem(item.id)}>
                  <Feather name="trash-2" size={18} color={theme.danger} />
                </Pressable>
                <ThemedText type="body" style={styles.itemTotal}>
                  {formatCurrency(item.total)}
                </ThemedText>
                <View style={styles.itemDetails}>
                  <ThemedText type="body">{item.categoryName}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {item.quantity} x {formatCurrency(item.unitPrice)}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            الإجمالي
          </ThemedText>

          <View style={styles.totalRow}>
            <ThemedText type="body">{formatCurrency(calculateSubtotal())}</ThemedText>
            <ThemedText type="body">المجموع الفرعي</ThemedText>
          </View>

          <FormInput
            label="الخصم"
            value={discount}
            onChangeText={setDiscount}
            placeholder="0"
            keyboardType="numeric"
          />

          <View style={[styles.totalRow, styles.grandTotal]}>
            <ThemedText type="h3" style={{ color: theme.primary }}>
              {formatCurrency(calculateTotal())}
            </ThemedText>
            <ThemedText type="h4">الإجمالي</ThemedText>
          </View>
        </View>

        <FormInput
          label="ملاحظات"
          value={notes}
          onChangeText={setNotes}
          placeholder="ملاحظات إضافية"
          multiline
          numberOfLines={2}
          style={styles.multilineInput}
        />

        <View style={styles.buttonContainer}>
          <ActionButton
            title="حفظ الفاتورة"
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

      {renderDistributorPicker()}
      {renderCategoryPicker()}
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
  section: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    textAlign: "right",
    marginBottom: Spacing.md,
  },
  itemInputRow: {
    flexDirection: "row-reverse",
    gap: Spacing.md,
  },
  itemInputHalf: {
    flex: 1,
  },
  itemRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  itemDetails: {
    flex: 1,
    alignItems: "flex-end",
  },
  itemTotal: {
    marginHorizontal: Spacing.md,
    fontWeight: "600",
  },
  totalRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  grandTotal: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
  },
  multilineInput: {
    height: 60,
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
