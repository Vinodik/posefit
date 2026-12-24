# PoseFit — Real-Time AI Posture Coach & Fitness Assistant

[![React](https://img.shields.io/badge/React-19.0.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Capacitor](https://img.shields.io/badge/Capacitor-8.0.0-119DFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-0.10.35-FF6F00?logo=google&logoColor=white)](https://ai.google.dev/edge/mediapipe/solutions/guide)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.0.0-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**PoseFit** is an AI-powered, cross-platform mobile and web application that delivers real-time posture analysis, live voice form coaching, personalized nutrition planning, and health-safety exercise protections. Operating at 60 FPS directly inside the browser or mobile WebView, PoseFit processes 33 3D skeletal landmarks locally without transmitting camera video streams to external servers.

---

## 📌 Executive Summary & System Overview

Traditional fitness applications provide static video tutorials without validating whether the user executes movements correctly or safely. **PoseFit** solves this problem by integrating:

1. **60 FPS Computer Vision Posture Analysis**: Detects joint angles, rep completion phases, and form faults (knee cave, back sag, shallow depth, elbow flare).
2. **Persistent Single-Athlete Tracking**: Automatically locks onto the primary user closest to the camera, filtering out background passersby.
3. **AI Health Safety & Injury Protection**: Evaluates preset and custom-typed medical conditions (e.g. *"leg fracture"*), locking high-risk exercises with red warning banners.
4. **Personalized Nutrition & Coaching Chatbot**: Calculates BMR, TDEE, macro ratios, vegetarian/non-veg meal plans, and joint rehabilitation protocols.
5. **Live Daily 30-Minute Goal Ring**: Dynamically tracks accumulated daily workout durations, streaks, and exports downloadable PDF progress reports.

---

## 🏗️ 1. System Architecture Block Diagram

```
========================================================================================
                          POSEFIT SYSTEM ARCHITECTURE DIAGRAM
========================================================================================

                            +--------------------------+
                            |      User / Athlete      |
                            |          (User)          |
                            +------------+-------------+
                                         |
                       Use System        |        View Results & Audio
                     (Camera Feed)       v            (Voice Cues)
                            +--------------------------+
                            |  React 19 & Capacitor    |
                            |   (Presentation Layer)   |
                            +------------+-------------+
                                         |
                        REST API Request | API Response
                                         v
                            +--------------------------+
                            | PoseFit Session Manager  |
                            |   (Backend Controller)   |
                            +----+----------------+----+
                                 |                |
             60 FPS Video Stream |                | Send Profile & Health Data
                                 v                v
     +-----------------------------------+    +-----------------------------------+
     |     MediaPipe Pose Landmarker     |    |     AI Health & Macro Engine      |
     |   (33-Point Skeletal Network)     |    |   (BMR, TDEE, Diet & Macro Planner) |
     +-----------------+-----------------+    +-----------------+-----------------+
                       |                                        |
                       v                                        v
     +-----------------------------------+    +-----------------------------------+
     |   Single-Athlete Nearest Lock     |    |     Health Safety Protection      |
     |  (Centroid & Scale Persistence)   |    |   (Exercise Locking & Injury Check)|
     +-----------------+-----------------+    +-----------------+-----------------+
                       |                                        |
                       v                                        |
     +-----------------------------------+                      |
     |   3D Vector Biomechanics Engine   |                      |
     |  (Joint Angles, Rep State Machine)|                      |
     +-----------------+-----------------+                      |
                       |                                        |
                       v                                        |
     +-----------------------------------+                      |
     |   Native Audio & Haptic Engine    |                      |
     |   (Real-Time Text-To-Speech Cues) |                      |
     +-----------------+-----------------+                      |
                       |                                        |
      Send Rep Events  |                                        | Health Metadata
      & Form Scores    |                                        |
                       +----------------+-----------------------+
                                        |
                                        v
                            +--------------------------+
                            |   Supabase / PostgreSQL  |
                            |  (Execution History &    |
                            |    Row Level Security)   |
                            +------------+-------------+
                                         |
                                         | Read/Store Execution Data,
                                         | Profiles & Health Metadata
                                         +-------------------------------> Controller
========================================================================================
```

### Architectural Flow (Mermaid Specification)

```mermaid
graph TD
    User["User / Athlete<br/>(User)"]
    
    User -->|Camera Input & Touch Interactions| Frontend["React 19 & Capacitor Native App<br/>(Dashboard / Workout UI / Camera Feed)"]
    Frontend -->|View Live Scores & Audio Cues| User
    
    Frontend <-->|HTTPS / REST Requests| Controller["PoseFit Session Controller<br/>(TanStack State Manager & Router)"]
    
    %% Left Branch: Real-Time Computer Vision & Motion Tracking Pipeline
    Controller -->|60 FPS Camera Stream| VisionEngine["MediaPipe Pose Landmarker<br/>(33-Point Skeletal Neural Network)"]
    VisionEngine --> TrackingLock["Single-Athlete Nearest Lock<br/>(Persistent Centroid & Scale Filter)"]
    TrackingLock --> BiomechanicsEngine["3D Vector Biomechanics Engine<br/>(Joint Angles, Rep State Machine & Faults)"]
    BiomechanicsEngine --> FeedbackEngine["Native Audio & Haptic Feedback<br/>(Text-To-Speech Voice Cues)"]
    FeedbackEngine -->|Send Rep Events & Form Scores| Database[("Supabase / PostgreSQL<br/>(Sessions, Reps, Profiles, RLS)")]
    
    %% Right Branch: AI Health Safety & Nutrition Engine
    Controller -->|Send Health & Profile Data| AIEngine["AI Health & Macro Engine<br/>(BMR/TDEE & Diet Planner)"]
    AIEngine --> SafetyEvaluator["Health Safety Protection<br/>(Exercise Locking & Injury Risk Checks)"]
    SafetyEvaluator -->|Store Health & Diet Metadata| Database
    
    %% Bottom Database Feedback to Controller
    Database -->|Read Profiles, Workouts & Health Rules| Controller
```

---

## 🔄 2. Data Flow Diagram (DFD Level-1 Block Diagram)

```
========================================================================================
                       DATA FLOW DIAGRAM (DFD LEVEL-1) BLOCK DIAGRAM
========================================================================================

  +------------------+         Credentials / Injury Input        +------------------+
  |  USER / ATHLETE  | ----------------------------------------> |  1.0 AUTH &      |
  | (External Entity)|                                           |   ONBOARDING     |
  +--------+---------+                                           +--------+---------+
           |                                                              |
           | Raw Camera Stream (60 FPS)                                   | User Profile
           v                                                              v
  +------------------+     33 Landmarks      +------------------+  Health Rules  +------------------+
  |  2.0 VISION      | --------------------> | 3.0 BIOMECHANICS | -------------> | 4.0 HEALTH       |
  |   INFERENCE      |                       |     ENGINE       |                |    SAFETY        |
  +------------------+                       +--------+---------+                +--------+---------+
                                                      |                                   |
                                       Form Faults    |                                   | Restricted
                                       & Rep Counts   v                                   v Status
                                             +------------------+                +------------------+
                                             | 5.0 AUDIO / TTS  |                | SUPABASE DB      |
                                             |   VOICE ENGINE   | -------------> | DATA PERSISTENCE |
                                             +------------------+                +------------------+
========================================================================================
```

### Data Processing Steps
1. **User Authentication & Onboarding (Process 1.0)**: User submits credentials and inputs preset/custom health conditions.
2. **Vision Inference (Process 2.0)**: Camera feeds 60 FPS video frames into MediaPipe; candidate poses are filtered by the Nearest Single-Athlete Lock algorithm.
3. **Biomechanics Analysis (Process 3.0)**: Calculates 3D joint vector angles and evaluates movement state machines (`standing` $\rightarrow$ `bottom depth` $\rightarrow$ `ascending` $\rightarrow$ `rep logged`).
4. **Health Safety Evaluation (Process 4.0)**: Cross-references exercise muscle categories against user injuries, restricting high-risk exercises.
5. **Audio Feedback (Process 5.0)**: Triggers instant Text-to-Speech voice cues for form corrections.

---

## 🔬 3. Core Biomechanics & Computer Vision Engine

```
========================================================================================
                    MEDIAPIPE 33-POINT SKELETAL LANDMARK INDEX MAP
========================================================================================

                                  [0] NOSE
                                /          \
                     [1,2,3] L_EYE       [4,5,6] R_EYE
                        [7] L_EAR         [8] R_EAR
                          \                 /
                           [9] MOUTH_L  [10] MOUTH_R
                                     |
                [11] L_SHOULDER -------------- [12] R_SHOULDER
                      /    \                     /    \
                     /      \                   /      \
            [13] L_ELBOW     |                 |     [14] R_ELBOW
                 |           |                 |          |
            [15] L_WRIST     |                 |     [16] R_WRIST
           [17,19,21] HAND   |                 |    [18,20,22] HAND
                             |                 |
                       [23] L_HIP ------------- [24] R_HIP
                            /                     \
                           /                       \
                     [25] L_KNEE               [26] R_KNEE
                          |                         |
                     [27] L_ANKLE              [28] R_ANKLE
                          |                         |
                     [29] L_HEEL               [30] R_HEEL
                          |                         |
                   [31] L_FOOT_INDEX         [32] R_FOOT_INDEX
========================================================================================
```

### A. 3D Joint Angle Vector Calculation
Joint angles $\theta \in [0^\circ, 180^\circ]$ at joint vertex $B$ between connected landmarks $A$ and $C$ are computed using the vector dot product:

$$\cos(\theta) = \frac{\vec{BA} \cdot \vec{BC}}{\|\vec{BA}\| \|\vec{BC}\|}$$

- **Knee Extension/Flexion**: $B = \text{Knee (25/26)}$, $A = \text{Hip (23/24)}$, $C = \text{Ankle (27/28)}$.
- **Push-Up Elbow Angle**: $B = \text{Elbow (13/14)}$, $A = \text{Shoulder (11/12)}$, $C = \text{Wrist (15/16)}$.
- **Body Line / Hip Sag**: $B = \text{Hip (23/24)}$, $A = \text{Shoulder (11/12)}$, $C = \text{Ankle (27/28)}$.

### B. Single-Athlete Persistent Nearest Lock Algorithm
When multiple people appear in camera view, PoseFit isolates the primary athlete using spatial centroid $C = (C_x, C_y)$ and torso scale $S$:

$$S = \text{height}(\text{Shoulders} \rightarrow \text{Hips}) \times \text{width}(\text{Left Shoulder} \rightarrow \text{Right Shoulder})$$

- **Candidate Filter**: Any secondary person with scale $S_{\text{candidate}} < 0.50 \times S_{\text{primary}}$ is filtered out as a background passerby.
- **Centroid Tracking**: Updates the primary athlete position frame-by-frame using Exponential Moving Average (EMA) smoothing ($0.25 \times C_{\text{new}} + 0.75 \times C_{\text{old}}$).

---

## 🛡️ 4. AI Health Safety & Restricted Exercise Matrix

PoseFit evaluates preset health selections AND custom typed notes (e.g. *"leg fracture"*, *"knee pain"*, *"wrist sprain"*, *"back strain"*) using [`src/lib/healthSafety.ts`](file:///C:/Users/vinod/Downloads/posefit-source/src/lib/healthSafety.ts):

| Reported Injury / Condition | Affected Exercise Categories | System Protection Action |
| :--- | :--- | :--- |
| **Leg / Knee / Ankle Issue** | Bodyweight Squat, Lunge, Reverse Lunge, High Knees, Squat Jump, Skater Jumps | 🔴 **Restricted**: Red card border, Lock icon 🔒, Launcher blocked, Safety Warning Dialog displayed |
| **Back / Spine Issue** | Superman, Russian Twist, Burpee, Deadlift | 🔴 **Restricted**: Red card border, Lock icon 🔒, Back strain warning banner displayed |
| **Shoulder / Wrist / Arm Issue**| Overhead Press, Push-Up, Diamond Push-Up, Tricep Dip, Shoulder Tap | 🔴 **Restricted**: Upper body load restriction applied |
| **Hypertension / Cardiac** | Plyometric Cardio (Burpees, Squat Jumps) | 🟡 **Caution**: High-impact heart rate spike warning displayed |

---

## 🥗 5. Personalized Nutrition & Macro Equations

### A. Mifflin-St Jeor BMR & TDEE Formula
$$\text{BMR} = 10 \times \text{weight (kg)} + 6.25 \times \text{height (cm)} - 5 \times \text{age} + 5$$
$$\text{TDEE} = \text{BMR} \times 1.4 \quad \text{(Daily Maintenance Calories)}$$
$$\text{Fat Loss Target} = \text{TDEE} - 450 \text{ kcal/day}$$
$$\text{Lean Muscle Target} = \text{TDEE} + 350 \text{ kcal/day}$$

### B. Daily Macro Ratios
- **Protein Goal**: $1.8\text{g} \text{ to } 2.0\text{g per kg of bodyweight}$.
- **Hydration Target**: $0.035 \times \text{weight (kg) in Liters/day}$.

---

## 💻 6. Hardware & Software Specifications Matrix

### A. Development Machine Specifications
- **Operating System**: Windows 10/11 (64-bit), macOS 13+ (Apple Silicon supported), or Linux (Ubuntu 22.04+).
- **Node.js**: `v20.x` or `v22.x` LTS.
- **Java Development Kit (JDK)**: Microsoft OpenJDK 21 LTS or JDK 17.
- **Android Studio**: Android Studio (Jellyfish / Ladybug / Koala or newer) with Android SDK 34/35/36.
- **Gradle**: Gradle 8.11.1 with Android Gradle Plugin (AGP) 8.9.1.
- **Hardware RAM**: 16 GB RAM minimum (32 GB recommended for emulators and Gradle daemons).
- **Storage**: 25 GB free SSD storage.

### B. End-User Runtime Specifications
- **Android Mobile**: Android 7.0 (API Level 24) or higher (Android 10+ recommended).
- **iOS Mobile**: iOS 14.0 or higher.
- **Web Browsers**: Chrome 90+, Safari 14.1+, Edge 90+, or Firefox 90+ with WebGL & Camera permissions.
- **Camera Hardware**: Built-in 720p 30fps camera (1080p 60fps recommended).
- **Device RAM**: 2 GB RAM minimum (3 GB+ recommended for 60fps pose inference).

---

## 🗄️ 7. Complete Supabase Database Schema & Setup

Run this script in your **[Supabase SQL Editor](https://supabase.com/dashboard/project/wropyncglrbydazouilu/sql/new)**:

```sql
-- 1. ENUMS
DO $$ BEGIN CREATE TYPE public.app_role AS ENUM ('admin', 'user'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.sex_type AS ENUM ('male','female','other','prefer_not_to_say'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.fitness_level AS ENUM ('beginner','intermediate','advanced'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.condition_type AS ENUM ('knee','back','shoulder','hypertension','pregnancy','none'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.session_status AS ENUM ('active','completed','abandoned'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. CREATE TABLES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  age INT CHECK (age >= 0 AND age <= 120),
  sex public.sex_type DEFAULT 'prefer_not_to_say',
  height_cm NUMERIC(5,1),
  weight_kg NUMERIC(5,1),
  fitness_level public.fitness_level DEFAULT 'beginner',
  avatar_url TEXT,
  onboarded BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);

CREATE TABLE IF NOT EXISTS public.health_conditions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  condition public.condition_type NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, condition)
);

CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  target_muscles TEXT[] NOT NULL DEFAULT '{}',
  tips TEXT[] NOT NULL DEFAULT '{}',
  default_reps INT NOT NULL DEFAULT 10,
  default_sets INT NOT NULL DEFAULT 3,
  met NUMERIC(4,1) NOT NULL DEFAULT 4.0,
  is_static BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES public.exercises(id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  total_reps INT NOT NULL DEFAULT 0,
  total_calories NUMERIC(6,2) NOT NULL DEFAULT 0,
  avg_form_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  status public.session_status NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS public.rep_events (
  id BIGSERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ts TIMESTAMPTZ NOT NULL DEFAULT now(),
  rep_number INT NOT NULL,
  form_score NUMERIC(5,2) NOT NULL,
  faults TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (user_id, code)
);

CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  voice_enabled BOOLEAN NOT NULL DEFAULT true,
  voice_rate NUMERIC(3,2) NOT NULL DEFAULT 1.0,
  units TEXT NOT NULL DEFAULT 'metric',
  camera_facing TEXT NOT NULL DEFAULT 'user',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_programs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('beginner','condition')),
  goal TEXT,
  condition_slug TEXT,
  minutes_per_day INTEGER NOT NULL CHECK (minutes_per_day BETWEEN 5 AND 180),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.program_days (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  program_id UUID NOT NULL REFERENCES public.user_programs(id) ON DELETE CASCADE,
  day_num INTEGER NOT NULL CHECK (day_num BETWEEN 1 AND 30),
  is_rest BOOLEAN NOT NULL DEFAULT false,
  exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
  est_kcal NUMERIC(6,2) NOT NULL DEFAULT 0,
  est_minutes INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  actual_kcal NUMERIC(6,2) NOT NULL DEFAULT 0,
  completed_indices INTEGER[] NOT NULL DEFAULT '{}',
  UNIQUE (program_id, day_num)
);

-- 3. EXCEPTION-SAFE NEW USER TRIGGER
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  BEGIN
    INSERT INTO public.profiles (id, display_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)))
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.user_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### SQL Query to Inspect All Registered User Profiles:

```sql
SELECT 
  p.id AS user_id,
  u.email,
  p.display_name,
  p.age,
  p.sex,
  p.height_cm,
  p.weight_kg,
  p.fitness_level,
  p.onboarded,
  ARRAY_AGG(hc.condition) FILTER (WHERE hc.condition IS NOT NULL) AS preset_conditions,
  MAX(hc.notes) AS custom_injury_notes,
  p.created_at AS registered_at
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
LEFT JOIN public.health_conditions hc ON hc.user_id = p.id
GROUP BY p.id, u.email, p.display_name, p.age, p.sex, p.height_cm, p.weight_kg, p.fitness_level, p.onboarded, p.created_at
ORDER BY p.created_at DESC;
```

---

## ⚡ 8. Installation & Execution Guide

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/posefit-source.git
cd posefit-source
npm install
```

### 2. Configure Environment Variables (`.env`)
```env
SUPABASE_PROJECT_ID="wropyncglrbydazouilu"
SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_ANON_KEY"
SUPABASE_URL="https://wropyncglrbydazouilu.supabase.co"

VITE_SUPABASE_PROJECT_ID="wropyncglrbydazouilu"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_ANON_KEY"
VITE_SUPABASE_URL="https://wropyncglrbydazouilu.supabase.co"
```

### 3. Run Web Development Server
```bash
npm run dev
```

### 4. Build Web Production Bundle
```bash
npm run build
```

---

## 📱 9. Android Mobile Build & Deployment

### 1. Sync Web Assets to Capacitor Android
```bash
npx cap sync android
```

### 2. Build Debug Android APK with Gradle
```bash
cd android
.\gradlew.bat assembleDebug
```
Output APK path: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## 📂 10. Project Directory Structure

```
posefit-source/
├── android/                        # Capacitor Android Native Project (Gradle)
├── src/
│   ├── assets/                     # App Logos, Exercise Visuals & Demo Videos
│   ├── components/                 # Core UI & Feature Components
│   │   ├── AIChatBot.tsx           # AI Fitness, Macro & Biomechanics Coach
│   │   ├── AppShell.tsx            # Global Navigation Layout Shell
│   │   ├── ProgramSetupDialog.tsx  # 30-Day Challenge Generator
│   │   ├── ProgressReportDialog.tsx# PDF Progress Report Dialog
│   │   ├── ThirtyDayBeginnerChallenge.tsx # 30-Day Challenge Lock Screen
│   │   ├── WorkoutSession.tsx      # Real-Time 60FPS Camera & AI Pose Tracker
│   │   └── ui/                     # Shadcn UI System Components
│   ├── integrations/supabase/      # Supabase Client & Database Types
│   ├── lib/                        # Core Utilities & AI Algorithms
│   │   ├── healthSafety.ts         # AI Injury Protection & Restricted Exercise Evaluator
│   │   ├── pdfDownloader.ts        # PDF Report Generation System
│   │   ├── queries.ts              # TanStack Query Definitions
│   │   └── pose/                   # MediaPipe & Geometry Processing
│   │       ├── exercises.ts        # 3D Vector Math & Exercise Angle Thresholds
│   │       ├── mediapipe.ts        # MediaPipe Pose Landmarker Model Loader
│   │       └── voice.ts            # Text-To-Speech Audio Cue Engine
│   └── routes/                     # TanStack File-Based Router
│       ├── __root.tsx              # Root Layout & Global Error Component
│       ├── auth.tsx                # Direct Email & Password Authentication
│       ├── index.tsx               # Entry Routing Handler
│       └── _authenticated/         # Authenticated App Routes
│           ├── dashboard.tsx       # Athlete Dashboard & Daily Ring Progress
│           ├── exercises.index.tsx # Exercises Library & Safety Warning Dialogs
│           ├── onboarding.tsx      # 3-Step Profile Onboarding & Custom Injury Inputs
│           ├── profile.tsx         # User Profile & Health Condition Settings
│           ├── program.day.$day.tsx# 30-Day Challenge Day Detail & Exercise Locks
│           └── workout.$slug.tsx   # Live Exercise Launcher & Health Restrictions
├── index.html                      # PWA Entry Document
├── package.json                    # Project Dependencies & Scripts
└── vite.config.ts                  # Vite Bundler Configuration
```


