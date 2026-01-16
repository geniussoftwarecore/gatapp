import React, { useState, useEffect } from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import {
  distributorStorage,
  transactionStorage,
  Distributor,
  Transaction,
} from "@/lib/storage";

export default function AccountStatementScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null);
  const [showDistributorPicker, setShowDistributorPicker] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDistributors();
  }, []);

  useEffect(() => {
    if (selectedDistributor) {
      loadTransactions();
    }
  }, [selectedDistributor]);

  const loadDistributors = async () => {
    const data = await distributorStorage.getAll();
    setDistributors(data);
  };

  const loadTransactions = async () => {
    if (!selectedDistributor) return;
    setLoading(true);
    const data = await transactionStorage.getByDistributor(selectedDistributor.id);
    setTransactions(data);
    setLoading(false);
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("ar-SA");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-SA");
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={[styles.transactionRow, { borderBottomColor: theme.border }]}>
      <View style={styles.transactionBalance}>
        <ThemedText
          type="body"
          style={{
            color: item.balance > 0 ? theme.danger : theme.success,
            fontWeight: "600",
          }}
        >
          {formatCurrency(item.balance)}
        </ThemedText>
      </View>
      <View style={styles.transactionAmounts}>
        <ThemedText type="small" style={{ color: theme.danger }}>
          {item.debit > 0 ? formatCurrency(item.debit) : "-"}
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.success }}>
          {item.credit > 0 ? formatCurrency(item.credit) : "-"}
        </ThemedText>
      </View>
      <View style={styles.transactionDetails}>
        <ThemedText type="body" numberOfLines={1}>
          {item.description}
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {formatDate(item.date)}
        </ThemedText>
      </View>
    </View>
  );

  const renderDistributorPicker = () => {
    if (!showDistributorPicker) return null;
    return (
      <View style={[styles.pickerOverlay]}>
        <View style={[styles.pickerContainer, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.pickerHeader}>
            <Pressable onPress={() => setShowDistributorPicker(false)}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
            <ThemedText type="h4">اختر الحساب</ThemedText>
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
                  الرصيد: {formatCurrency(item.currentBalance)}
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
      <View
        style={[
          styles.header,
          {
            paddingTop: headerHeight + Spacing.sm,
            backgroundColor: theme.backgroundRoot,
          },
        ]}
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
            {selectedDistributor?.name || "اختر الحساب"}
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
            <View style={styles.balanceRow}>
              <ThemedText
                type="h3"
                style={{
                  color:
                    selectedDistributor.currentBalance > 0
                      ? theme.danger
                      : theme.success,
                }}
              >
                {formatCurrency(selectedDistributor.currentBalance)}
              </ThemedText>
              <ThemedText type="body">الرصيد الحالي</ThemedText>
            </View>
          </View>
        ) : null}

        {selectedDistributor && transactions.length > 0 ? (
          <View
            style={[
              styles.tableHeader,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <ThemedText type="small" style={[styles.headerCell, styles.balanceCell]}>
              الرصيد
            </ThemedText>
            <ThemedText type="small" style={[styles.headerCell, styles.amountCell]}>
              مدين
            </ThemedText>
            <ThemedText type="small" style={[styles.headerCell, styles.amountCell]}>
              دائن
            </ThemedText>
            <ThemedText type="small" style={[styles.headerCell, styles.detailsCell]}>
              البيان
            </ThemedText>
          </View>
        ) : null}
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          transactions.length === 0 ? styles.emptyList : null,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        refreshing={loading}
        onRefresh={loadTransactions}
        ListEmptyComponent={
          selectedDistributor ? (
            <EmptyState
              icon="list"
              title="لا توجد حركات"
              subtitle="لم يتم تسجيل أي حركات على هذا الحساب"
            />
          ) : (
            <EmptyState
              icon="user"
              title="اختر حساب"
              subtitle="اختر حساب لعرض كشف الحساب"
            />
          )
        }
      />

      {renderDistributorPicker()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  selector: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    height: Spacing.inputHeight,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  selectorText: {
    textAlign: "right",
  },
  balanceCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  balanceRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tableHeader: {
    flexDirection: "row-reverse",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  headerCell: {
    fontWeight: "600",
    textAlign: "center",
  },
  detailsCell: {
    flex: 2,
    textAlign: "right",
  },
  amountCell: {
    width: 70,
  },
  balanceCell: {
    width: 80,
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
  transactionRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
  },
  transactionDetails: {
    flex: 2,
    alignItems: "flex-end",
  },
  transactionAmounts: {
    width: 140,
    flexDirection: "row-reverse",
    justifyContent: "space-around",
  },
  transactionBalance: {
    width: 80,
    alignItems: "flex-end",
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
