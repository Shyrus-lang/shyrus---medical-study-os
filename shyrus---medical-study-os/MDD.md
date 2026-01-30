# SHYRUS - Master Design Document (MDD)

## Project Overview
**SHYRUS** (Spider-inspired Hybrid Yield Revision & Unified Study) is a tactical Single-Page Application (SPA) designed as a "Medical Study OS" for doctors preparing for the FMGE (Foreign Medical Graduate Examination). The application is engineered to help medical professionals balance intense hospital duties with high-yield exam preparation through gamification, AI-driven adaptive planning, and clinical telemetry.

Key functional pillars include:
- **Neural Link (AI Core):** Integration with Gemini API for medical consultation and automated study planning.
- **Duty Protocol:** A specialized mode that "locks" user streaks during hospital shifts to prevent gamification penalties.
- **Synthesis Vault:** An intelligence processing hub for PDF analysis, flashcard generation, and rapid revision note extraction.
- **Tactical Analytics:** Real-time visualization of subject coverage, retention decay, and accuracy telemetry using Recharts.
- **Sanctuary Core:** A psychological buffering interface for emotional support and clinical journaling.

## Folder Structure & Architecture

The project follows a modular React architecture focused on state-centralization and view-based routing.

### Visual Tree-Map
```text
/ (Project Root)
├── App.tsx                 # Application Entry & Global State Management
├── constants.ts            # Static Data, Subject Lists, & Initial State Templates
├── index.html              # HTML5 Entry, PWA Metadata, & Script Imports
├── index.tsx               # React DOM Mounting Point
├── manifest.json           # PWA Web Manifest for Standalone Deployment
├── metadata.json           # Application Configuration & System Permissions
├── sw.js                   # Service Worker for Offline Resilience & Caching
├── types.ts                # Unified TypeScript Interface & Type Definitions
├── services/               # Logic & Integration Layer
│   ├── cloudStorage.ts     # Mock Logic for Neural Bridge Cloud Syncing
│   └── geminiService.ts    # AI Prompt Engineering & API Integration Logic
└── views/                  # Functional UI Module Layer
    ├── ArsenalView.tsx     # Subject & Topic Target Injection Hub
    ├── CalendarView.tsx    # Strategic Timeline & Daily Time-Table Mapping
    ├── ConsultantView.tsx  # Medical Expert AI Interface (Gemini 3 Pro)
    ├── Dashboard.tsx       # Tactical Command Center & Mission Log
    ├── EDiaryView.tsx      # Nexus Log for Clinical Experience Journaling
    ├── FocusView.tsx       # Deep Focus Protocol (Pomodoro Timer)
    ├── PlanningView.tsx    # Tactics Forge for AI-Generated Adaptive Plans
    ├── RankView.tsx        # User Dossier, Gamification Tiers, & Medals
    ├── ReflectionView.tsx  # Post-Mission After-Action Review (AAR)
    ├── RemindersView.tsx   # Alarm & Tactical Notification Hub
    ├── RevisionView.tsx    # Maintenance Hub for Retention & Accuracy Logs
    ├── SanctuaryView.tsx   # Empathic Link for Psychological Buffering
    ├── StatsView.tsx       # Diagnostic Telemetry & Performance Charts
    └── TrainingView.tsx    # Operational Briefing & System Onboarding
```

### Architectural Descriptions

#### 1. Core Orchestration (`/`)
- **App.tsx:** The "Central Nervous System." It houses the monolithic `AppState`, manages persistence to LocalStorage, and handles client-side routing via `HashRouter`.
- **types.ts:** The "Neural Blueprints." Defines every data structure used in the OS, ensuring strict typing for complex objects like `AppState`, `Subject`, and `Quest`.
- **sw.js:** The "Survival Protocol." Implements a cache-first strategy to ensure medical intelligence remains accessible during offline hospital environments.

#### 2. Services Layer (`/services`)
- **geminiService.ts:** The "Intelligence Link." Interfaces with Google Generative AI models. It uses `gemini-3-flash-preview` for rapid tasks (flashcards, schedules) and `gemini-3-pro-preview` for deep clinical reasoning.
- **cloudStorage.ts:** The "Nexus Bridge." Handles account linking and data migration simulations.

#### 3. View Layer (`/views`)
- **Dashboard.tsx:** Provides the primary operational context, merging study missions with hospital duty tasks.
- **StatsView.tsx:** Utilizes `Recharts` to transform raw study logs into actionable psychometric telemetry.
- **VaultView.tsx:** Manages "Primary Evidence" (PDFs) and "Neural Assets" (AI-generated cards/notes), simulating a localized file system.
- **RevisionView.tsx:** Implements a "Neural Decay" algorithm where subject retention percentages decrease over time unless refreshed by new record injections.