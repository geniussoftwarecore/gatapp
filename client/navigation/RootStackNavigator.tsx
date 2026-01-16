import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import { useScreenOptions } from "@/hooks/useScreenOptions";

import DistributorsScreen from "@/screens/DistributorsScreen";
import ContractorsScreen from "@/screens/ContractorsScreen";
import AddDistributorScreen from "@/screens/AddDistributorScreen";
import EditDistributorScreen from "@/screens/EditDistributorScreen";
import DistributorDetailsScreen from "@/screens/DistributorDetailsScreen";
import CategoriesScreen from "@/screens/CategoriesScreen";
import AddCategoryScreen from "@/screens/AddCategoryScreen";
import EditCategoryScreen from "@/screens/EditCategoryScreen";
import CreateInvoiceScreen from "@/screens/CreateInvoiceScreen";
import CreateVoucherScreen from "@/screens/CreateVoucherScreen";
import AccountStatementScreen from "@/screens/AccountStatementScreen";
import InvoicesReportScreen from "@/screens/InvoicesReportScreen";

export type RootStackParamList = {
  Main: undefined;
  Distributors: undefined;
  Contractors: undefined;
  AddDistributor: { type: "distributor" | "contractor" };
  EditDistributor: { id: string; type: "distributor" | "contractor" };
  DistributorDetails: { id: string };
  Categories: undefined;
  AddCategory: undefined;
  EditCategory: { id: string };
  CreateInvoice: undefined;
  CreateVoucher: { type: "receipt" | "payment" };
  AccountStatement: undefined;
  InvoicesReport: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Distributors"
        component={DistributorsScreen}
        options={{ headerTitle: "دليل الموزعين" }}
      />
      <Stack.Screen
        name="Contractors"
        component={ContractorsScreen}
        options={{ headerTitle: "دليل المقاولين" }}
      />
      <Stack.Screen
        name="AddDistributor"
        component={AddDistributorScreen}
        options={({ route }) => ({
          headerTitle: route.params?.type === "contractor" ? "إضافة مقاول" : "إضافة موزع",
        })}
      />
      <Stack.Screen
        name="EditDistributor"
        component={EditDistributorScreen}
        options={({ route }) => ({
          headerTitle: route.params?.type === "contractor" ? "تعديل مقاول" : "تعديل موزع",
        })}
      />
      <Stack.Screen
        name="DistributorDetails"
        component={DistributorDetailsScreen}
        options={{ headerTitle: "تفاصيل الحساب" }}
      />
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ headerTitle: "دليل الأصناف" }}
      />
      <Stack.Screen
        name="AddCategory"
        component={AddCategoryScreen}
        options={{ headerTitle: "إضافة صنف" }}
      />
      <Stack.Screen
        name="EditCategory"
        component={EditCategoryScreen}
        options={{ headerTitle: "تعديل صنف" }}
      />
      <Stack.Screen
        name="CreateInvoice"
        component={CreateInvoiceScreen}
        options={{ headerTitle: "فاتورة مبيعات" }}
      />
      <Stack.Screen
        name="CreateVoucher"
        component={CreateVoucherScreen}
        options={({ route }) => ({
          headerTitle: route.params?.type === "receipt" ? "سند قبض" : "سند صرف",
        })}
      />
      <Stack.Screen
        name="AccountStatement"
        component={AccountStatementScreen}
        options={{ headerTitle: "كشف الحساب" }}
      />
      <Stack.Screen
        name="InvoicesReport"
        component={InvoicesReportScreen}
        options={{ headerTitle: "تقرير الفواتير" }}
      />
    </Stack.Navigator>
  );
}
