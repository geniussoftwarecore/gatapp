import React, { useState, useCallback } from "react";
import { FlatList, StyleSheet, View, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";

import { ListItem } from "@/components/ListItem";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { invoiceStorage, Invoice } from "@/lib/storage";

export default function InvoicesReportScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const data = await invoiceStorage.getAll();
    setInvoices(data.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDelete = (id: string, invoiceNumber: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "تأكيد الحذف",
      `هل أنت متأكد من حذف الفاتورة "${invoiceNumber}"؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            await invoiceStorage.delete(id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            loadData();
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("ar-SA");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-SA");
  };

  const renderItem = ({ item }: { item: Invoice }) => (
    <ListItem
      title={`فاتورة ${item.invoiceNumber}`}
      subtitle={`${item.distributorName} - ${formatDate(item.date)}`}
      rightText={formatCurrency(item.total)}
      rightTextColor={theme.primary}
      onDelete={() => handleDelete(item.id, item.invoiceNumber)}
    />
  );

  const totalAmount = invoices.reduce((sum, inv) => sum + inv.total, 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {invoices.length > 0 ? (
        <View
          style={[
            styles.summary,
            {
              paddingTop: headerHeight + Spacing.sm,
              backgroundColor: theme.backgroundDefault,
            },
          ]}
        >
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <ThemedText type="h3" style={{ color: theme.primary }}>
                {formatCurrency(totalAmount)}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                إجمالي الفواتير
              </ThemedText>
            </View>
            <View style={styles.summaryItem}>
              <ThemedText type="h3">{invoices.length}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                عدد الفواتير
              </ThemedText>
            </View>
          </View>
        </View>
      ) : null}

      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: invoices.length > 0 ? Spacing.sm : headerHeight + Spacing.sm,
            paddingBottom: insets.bottom + Spacing.xl,
          },
          invoices.length === 0 ? styles.emptyList : null,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={invoices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <EmptyState
            icon="file-text"
            title="لا توجد فواتير"
            subtitle="لم يتم إنشاء أي فواتير بعد"
          />
        }
      />
    </View>
  );
}

import { ThemedText } from "@/components/ThemedText";

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summary: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  emptyList: {
    flex: 1,
  },
});
