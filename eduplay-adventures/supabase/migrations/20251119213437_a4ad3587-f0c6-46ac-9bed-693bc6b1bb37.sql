-- Create achievements table
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  points_reward INTEGER DEFAULT 0,
  rarity TEXT DEFAULT 'common',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on achievements
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- Anyone can view achievements
CREATE POLICY "Anyone can view achievements"
  ON public.achievements FOR SELECT
  USING (true);

-- Create user_achievements table
CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- Enable RLS on user_achievements
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

-- Users can view their own achievements
CREATE POLICY "Users can view their own achievements"
  ON public.user_achievements FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own achievements
CREATE POLICY "Users can insert their own achievements"
  ON public.user_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to check and award achievements
CREATE OR REPLACE FUNCTION public.check_and_award_achievements(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile RECORD;
  v_completed_games INTEGER;
  v_achievements_awarded JSONB DEFAULT '[]'::JSONB;
  v_achievement RECORD;
BEGIN
  -- Get user profile
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  
  -- Get completed games count
  SELECT COUNT(*) INTO v_completed_games 
  FROM public.user_progress 
  WHERE user_id = p_user_id AND completed = true;
  
  -- Check all achievements
  FOR v_achievement IN 
    SELECT a.* FROM public.achievements a
    WHERE NOT EXISTS (
      SELECT 1 FROM public.user_achievements ua 
      WHERE ua.user_id = p_user_id AND ua.achievement_id = a.id
    )
  LOOP
    -- Check if user meets the requirement
    IF (v_achievement.requirement_type = 'points' AND v_profile.points >= v_achievement.requirement_value) OR
       (v_achievement.requirement_type = 'games_completed' AND v_completed_games >= v_achievement.requirement_value) THEN
      
      -- Award the achievement
      INSERT INTO public.user_achievements (user_id, achievement_id)
      VALUES (p_user_id, v_achievement.id);
      
      -- Add bonus points if specified
      IF v_achievement.points_reward > 0 THEN
        UPDATE public.profiles 
        SET points = points + v_achievement.points_reward
        WHERE id = p_user_id;
      END IF;
      
      -- Add to awarded list
      v_achievements_awarded := v_achievements_awarded || jsonb_build_object(
        'id', v_achievement.id,
        'title', v_achievement.title,
        'icon', v_achievement.icon,
        'points_reward', v_achievement.points_reward
      );
    END IF;
  END LOOP;
  
  RETURN v_achievements_awarded;
END;
$$;

-- Function to update user points after completing a game
CREATE OR REPLACE FUNCTION public.update_user_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_game_points INTEGER;
BEGIN
  -- Only proceed if game was just completed
  IF NEW.completed = true AND (OLD.completed IS NULL OR OLD.completed = false) THEN
    -- Get points for this game
    SELECT points INTO v_game_points FROM public.games WHERE id = NEW.game_id;
    
    -- Update user profile points
    UPDATE public.profiles 
    SET points = points + COALESCE(v_game_points, 0)
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to update points when game is completed
CREATE TRIGGER on_game_completed
  AFTER INSERT OR UPDATE ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_points();