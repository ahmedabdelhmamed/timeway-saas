# TimeWay Project Context (Fresh Start)

## Project Overview
TimeWay is a study management & productivity platform for students, built to sync tasks, schedules, and study sessions securely across devices.

## Tech Stack
- Frontend: React + Vite + CSS
- Backend & Database: Supabase (PostgreSQL)
- Authentication: Supabase Auth (Email & Password)
- State Management: React Hooks & Supabase Client

## Database Architecture
1. **profiles**: بيانات الطالب الشخصية (مرتبطة بـ auth.users)
2. **subjects**: المواد الدراسية
3. **tasks**: المهام والواجبات المنزلية
4. **schedule_events**: الجدول والمواعيد
5. **study_sessions**: جلسات المذاكرة 

## Security (RLS)
- Row Level Security (RLS) enabled on all tables.
- Access strictly restricted to `auth.uid() = user_id`.