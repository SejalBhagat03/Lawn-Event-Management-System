# Zootopia: The Perfect System Flow

This document outlines the high-level architecture and detailed operational flow of the Zootopia ecosystem.

```mermaid
flowchart TD
    %% Entry & Auth
    User((User/Staff)) --> Auth{Authentication}
    Auth -->|Success| Dash[Unified Dashboard]
    
    subgraph "Shared Services"
        Dash --- Analytics[Real-time Analytics]
        Dash --- Settings[System Config]
        Dash --- Socket((Socket.io Engine))
    end

    %% LAWN MANAGEMENT FLOW
    subgraph "Lawn Management (Service Pipeline)"
        L_In[New Service Lead] --> L_Book[Booking Logic]
        L_Book --> L_Check{Validation}
        L_Check -->|Conflict/Blocked| L_Fail[Retry/Adjust]
        L_Check -->|Available| L_Exec[Execution Path]
        
        L_Exec --> L_CRM[Auto Client Upsert/Sync]
        L_Exec --> L_Invoice[Auto Invoice Generation]
        L_Exec --> L_Email[Email Confirmation Webhook]
        
        L_Invoice --> L_Pay[Payment Processing]
        
        L_Admin[Admin Actions] -->|Soft Delete| L_Trash[Recycle Bin / Cascade Move]
    end

    %% RESTRO MANAGEMENT FLOW
    subgraph "Restro Management (Transaction Pipeline)"
        R_Setup[Menu & Table Layout] --> R_Order[Order Placement]
        R_Order --> R_KOT[KOT Generation]
        
        R_KOT -->|Real-time Sync| Socket
        R_KOT --> R_Kitchen[Preparation]
        
        R_Kitchen -->|Served| R_Stock[Inventory Deduction Engine]
        R_Stock --> R_AI[AI Predictive Stock Insights]
        
        R_Order --> R_Bill[Billing & Checkout]
        R_Bill --> R_Exp[Expense & Revenue Tracking]
    end

    %% Data Layer
    L_Pay & R_Bill --> Analytics
    L_Trash & R_Stock & R_Exp --> DB[(MongoDB Atlas)]
    
    %% Notifications
    Socket -.->|Live Updates| User

    %% Styling
    classDef primary fill:#1e272e,color:#fff,stroke:#0fbcf9,stroke-width:3px;
    classDef lawn fill:#05c46b,color:#fff,stroke:#fff;
    classDef restro fill:#ff5e57,color:#fff,stroke:#fff;
    classDef storage fill:#3c40c6,color:#fff;
    classDef event fill:#ffa801,stroke-dasharray: 5 5;

    class Auth,Dash,Analytics,Settings primary;
    class L_In,L_Book,L_Check,L_Exec,L_CRM,L_Invoice,L_Email,L_Pay,L_Trash lawn;
    class R_Setup,R_Order,R_KOT,R_Kitchen,R_Stock,R_AI,R_Bill,R_Exp restro;
    class DB storage;
    class Socket event;
```

## 1. The Core Infrastructure
- **Authentication:** A unified gateway that determines access levels for Lawn or Restaurant staff.
- **Socket.io Engine:** The "nervous system" of the app. Every KOT change or Booking update is broadcasted instantly to all connected clients to prevent double-bookings or stale orders.
- **Central Analytics:** Aggregates revenue from both Service (Lawn) and Product (Restro) sales into a unified business health view.

## 2. Lawn Management Deep-Dive
- **Smart Identity (CRM):** The system automatically detects existing clients by their phone number during booking. If a client was "Deleted" but returns, the system **Auto-Restores** them.
- **Validation Engine:** Before a booking is saved, it cross-references `BlockedDays` and uses a **Buffer Time** logic to ensure no two jobs overlap.
- **Recycle Bin (Trash):** Instead of permanent deletion, a 3-way cascade moves Bookings, Invoices, and Client snapshots into a `Trash` collection for audit trails.

## 3. Restro Management Deep-Dive
- **The KOT Lifecycle:** Orders generate Kitchen Order Tickets. When a waiter marks a KOT as **'Served'**, the system triggers the **Deduction Engine**.
- **Ingredient Deduction:** The system parses item names (e.g., "Chicken Pizza") and automatically subtracts raw materials (e.g., "Chicken") from the inventory database.
- **AI Stock Management:** Uses transaction history to predict when stock will run low, helping managers reorder before items go out of stock.

## 4. Financial Consistency
- **Lawn Invoices:** Automatically generated the moment a booking is confirmed.
- **Restro Billing:** Dynamic checkout linked to Table status, ensuring tables are cleared in the system once payment is logged.
