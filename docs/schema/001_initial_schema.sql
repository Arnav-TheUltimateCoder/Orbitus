-- Orbitus OS - Initial Database Schema
-- Run this in the Supabase SQL Editor

-- 1. Profiles Table (Extends Supabase Auth)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'parent', 'admin')),
  avatar_url TEXT,
  phone_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Classes / Subjects Table
CREATE TABLE public.classes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;

-- 3. Enrollments (Maps users to classes)
CREATE TABLE public.enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(class_id, user_id)
);

ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

-- 4. Attendance Records
CREATE TABLE public.attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  marked_by UUID REFERENCES public.profiles(id),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(class_id, student_id, date)
);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------

-- Profiles: Users can read their own profile. Admins can read all.
CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" 
  ON public.profiles FOR SELECT 
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Classes: Anyone logged in can read classes. Admins can manage.
CREATE POLICY "Anyone can view classes" 
  ON public.classes FOR SELECT 
  USING (auth.uid() IS NOT NULL);

-- Enrollments: Users see their own enrollments. Teachers see enrollments for their classes.
CREATE POLICY "Users can view own enrollments" 
  ON public.enrollments FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Teachers can view class enrollments" 
  ON public.enrollments FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.enrollments e 
      WHERE e.class_id = public.enrollments.class_id 
      AND e.user_id = auth.uid() 
      AND e.role = 'teacher'
    )
  );

-- Attendance: Students see their own. Teachers can read/insert/update for their classes.
CREATE POLICY "Students can view own attendance" 
  ON public.attendance FOR SELECT 
  USING (auth.uid() = student_id);

CREATE POLICY "Teachers can manage attendance for their classes" 
  ON public.attendance FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.enrollments 
      WHERE class_id = public.attendance.class_id 
      AND user_id = auth.uid() 
      AND role = 'teacher'
    )
  );

-- --------------------------------------------------------
-- TRIGGERS
-- --------------------------------------------------------

-- Auto-create profile on Supabase Auth Signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'New'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
