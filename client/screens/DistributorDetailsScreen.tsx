import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, RouteProp, useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import {
  distributorStorage,
  transactionStorage,
  Distributor,
  Transaction,
} from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type DistributorDetailsRouteProp = RouteProp<RootStackParamList, "DistributorDetails">;

export default function DistributorDetailsScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const route = useRoute<DistributorDetailsRouteProp>();
  const { id } = route.params;

  const [distributor, setDistributor] = useState<Distributor | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const [dist, trans] = await Promise.all([
      distributorStorage.getById(id),
      transactionStorage.getByDistributor(id),
    ]);
    setDistributor(dist);
    setTransactions(trans.slice(-5).reverse());
    setLoading(false);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("ar-SA");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-SA");
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!distributor) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">لم يتم العثور على البيانات</ThemedText>
      </View>
    );
  }

  const totalDebit = transactions.reduce((sum, t) => sum + t.debit, 0);
  const totalCredit = transactions.reduce((sum, t) => sum + t.credit, 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={[styles.header, { backgroundColor: theme.backgroundDefault }, Shadows.md]}>
        <View style={[styles.avatar, { backgroundColor: theme.primary + "20" }]}>
          <Feather
            name={distributor.type === "contractor" ? "briefcase" : "user"}
            size={32}
            color={theme.primary}
          />
        </View>
        <ThemedText type="h3" style={styles.name}>
          {distributor.name}
        </ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary }}>
          {distributor.type === "contractor" ? "مقاول" : "موزع"}
        </ThemedText>
        
        <View style={styles.balanceContainer}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            الرصيد الحالي
          </ThemedText>
          <ThemedText
            type="h2"
            style={{
              color: distributor.currentBalance > 0 ? theme.danger : theme.success,
            }}
          >
            {formatCurrency(distributor.currentBalance)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          title="المدين"
          value={formatCurrency(totalDebit)}
          icon="arrow-up-right"
          color={theme.danger}
        />
        <View style={styles.statSpacer} />
        <StatCard
          title="الدائن"
          value={formatCurrency(totalCredit)}
          icon="arrow-down-left"
          color={theme.success}
        />
      </View>

      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          معلومات الاتصال
        </ThemedText>
        
        <View style={styles.infoRow}>
          <ThemedText type="body">{distributor.phone || "غير محدد"}</ThemedText>
          <View style={styles.infoLabel}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              الهاتف
            </ThemedText>
            <Feather name="phone" size={16} color={theme.textSecondary} />
          </View>
        </View>

        <View style={styles.infoRow}>
          <ThemedText type="body">{distributor.address || "غير محدد"}</ThemedText>
          <View style={styles.infoLabel}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              العنوان
            </ThemedText>
            <Feather name="map-pin" size={16} color={theme.textSecondary} />
          </View>
        </View>

        <View style={styles.infoRow}>
          <ThemedText type="body">{formatCurrency(distributor.creditLimit)}</ThemedText>
          <View style={styles.infoLabel}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              حد الائتمان
            </ThemedText>
            <Feather name="credit-card" size={16} color={theme.textSecondary} />
          </View>
        </View>
      </View>

      {transactions.length > 0 ? (
        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            آخر الحركات
          </ThemedText>
          
          {transactions.map((transaction) => (
            <View
              key={transaction.id}
              style={[styles.transactionRow, { borderBottomColor: theme.border }]}
            >
              <ThemedText
                type="body"
                style={{
                  color: transaction.debit > 0 ? theme.danger : theme.success,
                  fontWeight: "600",
                }}
              >
                {transaction.debit > 0
                  ? `+${formatCurrency(transaction.debit)}`
                  : `-${formatCurrency(transaction.credit)}`}
              </ThemedText>
              <View style={styles.transactionDetails}>
                <ThemedText type="body" numberOfLines={1}>
                  {transaction.description}
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {formatDate(transaction.date)}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {distributor.notes ? (
        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            ملاحظات
          </ThemedText>
          <ThemedText type="body" style={{ textAlign: "right" }}>
            {distributor.notes}
          </ThemedText>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  name: {
    marginBottom: Spacing.xs,
  },
  balanceContainer: {
    alignItems: "center",
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    width: "100%",
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  statSpacer: {
    width: Spacing.md,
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
  infoRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  infoLabel: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: Spacing.xs,
  },
  transactionRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  transactionDetails: {
    flex: 1,
    alignItems: "flex-end",
    marginLeft: Spacing.md,
  },
});
