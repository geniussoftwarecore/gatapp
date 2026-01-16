# نظام الموزعين (Distributor Management System)

A comprehensive mobile application for managing distributors, contractors, invoices, vouchers, and account statements. Built with React Native/Expo for iOS and Android.

## Overview

This is a mobile business management system that allows users to:
- Manage distributors and contractors (add, edit, delete, view details)
- Manage product categories
- Create sales invoices with multiple items
- Create receipt and payment vouchers
- View account statements and transaction history
- Track balances and receivables

## Project Structure

```
client/
├── components/       # Reusable UI components
│   ├── ActionButton.tsx    # Styled action buttons
│   ├── EmptyState.tsx      # Empty list state component
│   ├── FormInput.tsx       # Form input with label
│   ├── ListItem.tsx        # List item with actions
│   ├── MenuCard.tsx        # Menu navigation card
│   ├── SectionHeader.tsx   # Section header
│   └── StatCard.tsx        # Statistics card
├── screens/          # App screens
│   ├── HomeScreen.tsx              # Dashboard
│   ├── DistributorsScreen.tsx      # Distributors list
│   ├── ContractorsScreen.tsx       # Contractors list
│   ├── AddDistributorScreen.tsx    # Add distributor/contractor
│   ├── EditDistributorScreen.tsx   # Edit distributor/contractor
│   ├── DistributorDetailsScreen.tsx # Distributor details
│   ├── CategoriesScreen.tsx        # Categories list
│   ├── AddCategoryScreen.tsx       # Add category
│   ├── EditCategoryScreen.tsx      # Edit category
│   ├── CreateInvoiceScreen.tsx     # Create sales invoice
│   ├── CreateVoucherScreen.tsx     # Create receipt/payment voucher
│   ├── AccountStatementScreen.tsx  # Account statement
│   ├── InvoicesReportScreen.tsx    # Invoices report
│   └── SettingsScreen.tsx          # App settings
├── navigation/       # Navigation configuration
├── lib/              # Utilities and storage
│   └── storage.ts    # AsyncStorage data management
├── constants/        # Theme and constants
└── hooks/            # Custom React hooks

server/               # Express.js backend (for API endpoints if needed)
```

## Data Storage

The app uses AsyncStorage for local data persistence. All data is stored on the device:

- **Distributors**: Name, phone, address, type, credit limit, balance
- **Categories**: Name, description, active status
- **Invoices**: Invoice number, items, totals, date
- **Vouchers**: Receipt/payment vouchers with amounts
- **Transactions**: Account transaction history

## Features

### Directories
- **Distributors Directory**: Manage distributor accounts
- **Contractors Directory**: Manage contractor accounts
- **Categories Directory**: Manage product categories

### Invoices & Vouchers
- **Sales Invoice**: Create invoices with multiple items, discounts, and totals
- **Receipt Voucher**: Record received payments
- **Payment Voucher**: Record made payments

### Reports
- **Account Statement**: View transaction history for any account
- **Invoices Report**: View all invoices with totals

### Settings
- **Change Password**: Update app password
- **App Info**: Version information

## Design

The app follows RTL (Right-to-Left) layout for Arabic language support with:
- Blue primary color theme (#1A73E8)
- Clean, professional business UI
- Haptic feedback on interactions
- Smooth animations and transitions
- iOS liquid glass design elements

## Running the App

The app runs on port 8081 (Expo) and the backend on port 5000.

To test on a physical device:
1. Install Expo Go from App Store / Google Play
2. Scan the QR code from the URL bar menu
