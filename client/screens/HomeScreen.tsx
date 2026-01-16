import React, { useState, useCallback } from "react";
import { View, ScrollView, StyleSheet, Image, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { MenuCard } from "@/components/MenuCard";
import { StatCard } from "@/components/StatCard";
import { SectionHeader } from "@/components/SectionHeader";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { statsStorage } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalDistributors: 0,
    totalContractors: 0,
    totalInvoices: 0,
    totalReceivables: 0,
  });

  const loadStats = useCallback(async () => {
    const data = await statsStorage.getDashboardStats();
    setStats(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("ar-SA");
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Animated.View
        entering={FadeInDown.delay(100).duration(400)}
        style={styles.logoContainer}
      >
        <Image
          source={require("../../assets/images/icon.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <ThemedText type="h2" style={styles.appTitle}>
          نظام الموزعين
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.appSubtitle, { color: theme.textSecondary }]}
        >
          إدارة الموزعين والفواتير والحسابات
        </ThemedText>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(200).duration(400)}
        style={styles.statsContainer}
      >
        <View style={styles.statsRow}>
          <StatCard
            title="الموزعين"
            value={stats.totalDistributors}
            icon="users"
            color={theme.primary}
          />
          <View style={styles.statSpacer} />
          <StatCard
            title="المقاولين"
            value={stats.totalContractors}
            icon="briefcase"
            color={theme.success}
          />
        </View>
        <View style={[styles.statsRow, { marginTop: Spacing.md }]}>
          <StatCard
            title="الفواتير"
            value={stats.totalInvoices}
            icon="file-text"
            color={theme.warning}
          />
          <View style={styles.statSpacer} />
          <StatCard
            title="المستحقات"
            value={formatCurrency(stats.totalReceivables)}
            icon="dollar-sign"
            color={theme.danger}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).duration(400)}>
        <SectionHeader title="الأدلة" />
        <View style={styles.menuContainer}>
          <MenuCard
            title="دليل الموزعين"
            subtitle="إدارة بيانات الموزعين"
            icon="users"
            iconColor={theme.primary}
            onPress={() => navigation.navigate("Distributors")}
          />
          <MenuCard
            title="دليل المقاولين"
            subtitle="إدارة بيانات المقاولين"
            icon="briefcase"
            iconColor={theme.success}
            onPress={() => navigation.navigate("Contractors")}
          />
          <MenuCard
            title="دليل الأصناف"
            subtitle="إدارة أصناف المنتجات"
            icon="package"
            iconColor="#9333EA"
            onPress={() => navigation.navigate("Categories")}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).duration(400)}>
        <SectionHeader title="الفواتير والسندات" />
        <View style={styles.menuContainer}>
          <MenuCard
            title="فاتورة مبيعات"
            subtitle="إنشاء فاتورة مبيعات جديدة"
            icon="file-plus"
            iconColor={theme.warning}
            onPress={() => navigation.navigate("CreateInvoice")}
          />
          <MenuCard
            title="سند قبض"
            subtitle="تسجيل مبلغ مستلم"
            icon="download"
            iconColor={theme.success}
            onPress={() => navigation.navigate("CreateVoucher", { type: "receipt" })}
          />
          <MenuCard
            title="سند صرف"
            subtitle="تسجيل مبلغ مدفوع"
            icon="upload"
            iconColor={theme.danger}
            onPress={() => navigation.navigate("CreateVoucher", { type: "payment" })}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(500).duration(400)}>
        <SectionHeader title="التقارير" />
        <View style={styles.menuContainer}>
          <MenuCard
            title="كشف الحساب"
            subtitle="عرض حركات الحساب"
            icon="list"
            iconColor="#0EA5E9"
            onPress={() => navigation.navigate("AccountStatement")}
          />
          <MenuCard
            title="تقرير الفواتير"
            subtitle="جميع الفواتير"
            icon="file-text"
            iconColor="#F97316"
            onPress={() => navigation.navigate("InvoicesReport")}
          />
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoContainer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: Spacing.md,
  },
  appTitle: {
    textAlign: "center",
  },
  appSubtitle: {
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  statsContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
  },
  statSpacer: {
    width: Spacing.md,
  },
  menuContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
});
