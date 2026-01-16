import React, { useState, useCallback } from "react";
import { FlatList, StyleSheet, View, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect, useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { ListItem } from "@/components/ListItem";
import { EmptyState } from "@/components/EmptyState";
import { ActionButton } from "@/components/ActionButton";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { distributorStorage, Distributor } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type DistributorsRouteProp = RouteProp<RootStackParamList, "Distributors">;

interface Props {
  type?: "distributor" | "contractor";
}

export default function DistributorsScreen({ type: propType }: Props) {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<DistributorsRouteProp>();
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const distributorType = propType || "distributor";
  const isContractor = distributorType === "contractor";
  const title = isContractor ? "المقاولين" : "الموزعين";

  const loadData = useCallback(async () => {
    const data = await distributorStorage.getByType(distributorType);
    setDistributors(data);
  }, [distributorType]);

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

  const handleDelete = (id: string, name: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "تأكيد الحذف",
      `هل أنت متأكد من حذف "${name}"؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            await distributorStorage.delete(id);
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

  const renderItem = ({ item }: { item: Distributor }) => (
    <ListItem
      title={item.name}
      subtitle={item.phone}
      rightText={formatCurrency(item.currentBalance)}
      rightTextColor={item.currentBalance > 0 ? theme.danger : theme.success}
      onPress={() =>
        navigation.navigate("DistributorDetails", { id: item.id })
      }
      onEdit={() =>
        navigation.navigate("EditDistributor", {
          id: item.id,
          type: distributorType,
        })
      }
      onDelete={() => handleDelete(item.id, item.name)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.sm,
            paddingBottom: insets.bottom + Spacing.xl + 70,
          },
          distributors.length === 0 ? styles.emptyList : null,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={distributors}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <EmptyState
            icon={isContractor ? "briefcase" : "users"}
            title={`لا يوجد ${title}`}
            subtitle={`قم بإضافة ${title} للبدء`}
          />
        }
      />
      <View
        style={[
          styles.fabContainer,
          { bottom: insets.bottom + Spacing.lg },
        ]}
      >
        <ActionButton
          title={`إضافة ${isContractor ? "مقاول" : "موزع"}`}
          icon="plus"
          onPress={() =>
            navigation.navigate("AddDistributor", { type: distributorType })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  fabContainer: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
  },
});
