import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Star, Target, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import mascotMage from "@/assets/mascot-robot.png"; // themed mascot
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";

type UserAchievementRow = Database["public"]["Tables"]["user_achievements"]["Row"];
type AchievementRow = Database["public"]["Tables"]["achievements"]["Row"];

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: string;
  points_reward: number;
  earned_at?: string | null;
}

interface ProfileData {
  full_name: string;
  points: number;
  grade: number;
}

// small helper for rarity glow classes
const rarityClass = (rarity: string) => {
  switch (rarity) {
    case "common":
      return "ring-0 bg-white/70";
    case "rare":
      return "ring-2 ring-blue-300/40 shadow-md";
    case "epic":
      return "ring-2 ring-purple-300/45 shadow-lg";
    case "legendary":
      return "ring-4 ring-orange-300/40 shadow-2xl";
    default:
      return "ring-0";
  }
};

export default function Profile() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [earnedSet, setEarnedSet] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  // UI state
  const [pointsAnimated, setPointsAnimated] = useState(0);
  const [progressAnimated, setProgressAnimated] = useState(0);
  const [newEarnedIds, setNewEarnedIds] = useState<Record<string, boolean>>({});
  const confettiTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    loadProfileAndAchievements();
    // cleanup confetti timers on unmount
    return () => {
      Object.values(confettiTimersRef.current).forEach((id) => clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProfileAndAchievements = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      // fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, points, grade")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // fetch all achievements (ordered by rarity so UX groups them)
      const { data: achievementsData, error: achievementsError } = await supabase
        .from("achievements")
        .select("id, title, description, icon, rarity, points_reward")
        .order("rarity", { ascending: true });

      if (achievementsError) throw achievementsError;

      // fetch user's earned achievements
      const { data: userAchievements, error: userAchievementsError } = await supabase
        .from("user_achievements")
        .select("achievement_id, earned_at")
        .eq("user_id", user.id);

      if (userAchievementsError) throw userAchievementsError;

      const earnedMap = new Map(userAchievements.map((ua: UserAchievementRow) => [ua.achievement_id, ua.earned_at]));
      const earnedIdsSet = new Set<string>(Array.from(earnedMap.keys()));

      // detect newly earned since last load (simple heuristic: if earned and we didn't have it in state before)
      const newlyEarned: Record<string, boolean> = {};
      achievementsData.forEach((ach: AchievementRow) => {
        const wasEarned = earnedMap.has(ach.id);
        if (wasEarned && !earnedSet.has(ach.id)) {
          newlyEarned[ach.id] = true;
          // clear indicator after 2s
          const t = window.setTimeout(() => {
            setNewEarnedIds((s) => {
              const copy = { ...s };
              delete copy[ach.id];
              return copy;
            });
          }, 1900);
          confettiTimersRef.current[ach.id] = t;
        }
      });

      // merge earned_at into achievements array
      const merged = (achievementsData || []).map((a: AchievementRow) => ({
        ...a,
        earned_at: earnedMap.get(a.id) || null,
      }));

      setAchievements(merged);
      setEarnedSet(earnedIdsSet);
      setNewEarnedIds(newlyEarned);

      // animate counters (respect reduceMotion)
      const total = merged.length;
      const earnedCount = earnedIdsSet.size;
      const completionRate = Math.round((earnedCount / Math.max(1, total)) * 100);

      if (reduceMotion) {
        setPointsAnimated(profileData.points || 0);
        setProgressAnimated(completionRate);
      } else {
        animateNumber(profileData.points || 0, setPointsAnimated, 800);
        animateNumber(completionRate, setProgressAnimated, 800);
      }

      setLoading(false);
    } catch (err) {
      console.error("Error loading profile/achievements:", err);
      setLoading(false);
    }
  };

  // small number animator
  const animateNumber = (target: number, setter: (n: number) => void, duration = 800) => {
    if (reduceMotion) {
      setter(target);
      return;
    }
    const steps = Math.min(40, Math.max(8, Math.floor(duration / 20)));
    let cur = 0;
    const inc = Math.max(1, Math.round(target / steps));
    const t = window.setInterval(() => {
      cur = Math.min(target, cur + inc);
      setter(Math.round(cur));
      if (cur >= target) clearInterval(t);
    }, duration / steps);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-24 flex items-center justify-center bg-gradient-to-br from-purple-100 via-indigo-50 to-pink-50">
          <div className="text-2xl font-semibold text-purple-700">Opening your spellbook... ✨</div>
        </div>
      </>
    );
  }

  const totalAchievements = achievements.length;
  const earnedCount = earnedSet.size;
  const completionRate = Math.round((earnedCount / Math.max(1, totalAchievements)) * 100);

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 pb-12 px-4 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-start gap-6">
            <motion.div
              initial={reduceMotion ? {} : { scale: 0.96, opacity: 0, y: -6 }}
              animate={reduceMotion ? {} : { scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
              className="relative"
            >
              {/* magic circle avatar */}
              <div className="relative w-28 h-28">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 opacity-40 blur-sm" />
                <motion.div
                  className="relative z-10 w-28 h-28 rounded-full flex items-center justify-center text-white text-4xl font-bold ring-4 ring-indigo-200/20"
                  animate={reduceMotion ? {} : { rotate: [0, 6, -4, 0] }}
                  transition={{ duration: 6, repeat: Infinity }}
                >
                  {profile?.full_name?.charAt(0).toUpperCase() ?? "S"}
                </motion.div>

                {/* subtle aura */}
                <motion.span
                  aria-hidden
                  className="absolute -inset-1 rounded-full pointer-events-none"
                  initial={reduceMotion ? {} : { scale: 0.9, opacity: 0.12 }}
                  animate={reduceMotion ? {} : { scale: 1.15, opacity: [0.12, 0.3, 0.12] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
              </div>
            </motion.div>

            <div className="flex-1">
              <motion.h1
                initial={reduceMotion ? {} : { opacity: 0, y: -6 }}
                animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="text-3xl font-extrabold text-indigo-900"
              >
                {profile?.full_name}
              </motion.h1>
              <p className="text-muted-foreground mb-4">Grade {profile?.grade} • Young Wizard</p>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Star className="w-6 h-6 text-yellow-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">Points</p>
                    <motion.div
                      initial={reduceMotion ? {} : { opacity: 0 }}
                      animate={reduceMotion ? {} : { opacity: 1 }}
                      transition={{ delay: 0.08 }}
                      className="text-2xl font-bold text-indigo-900"
                    >
                      {pointsAnimated}
                    </motion.div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-pink-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Badges</p>
                    <motion.div
                      initial={reduceMotion ? {} : { opacity: 0 }}
                      animate={reduceMotion ? {} : { opacity: 1 }}
                      transition={{ delay: 0.1 }}
                      className="text-2xl font-bold text-pink-600"
                    >
                      {earnedCount}/{totalAchievements}
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>

            {/* mascot floating */}
            <motion.img
              src={mascotMage}
              alt="Helper Mage"
              className="w-24 h-24 rounded-full drop-shadow-lg"
              initial={reduceMotion ? {} : { y: -6, opacity: 0 }}
              animate={reduceMotion ? {} : { y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </div>

          {/* Achievement Progress (XP bar) */}
          <Card className="p-6 mb-8 rounded-2xl bg-gradient-to-br from-white/70 to-indigo-50 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-700" />
                <h2 className="text-lg font-semibold text-indigo-900">Achievement Progress</h2>
              </div>

              <div className="text-sm font-semibold text-indigo-700">{completionRate}%</div>
            </div>

            <div className="h-4 bg-indigo-100 rounded-full overflow-hidden">
              <motion.div
                initial={reduceMotion ? {} : { width: 0 }}
                animate={{ width: `${progressAnimated}%` }}
                transition={{ duration: 0.9 }}
                className="h-full bg-gradient-to-r from-indigo-600 to-pink-500"
                style={{ width: `${progressAnimated}%` }}
              />
            </div>
          </Card>

          {/* Achievements Grid */}
          <div>
            <h2 className="text-2xl font-bold text-indigo-900 mb-6 flex items-center gap-2">
              <Award className="w-6 h-6" />
              Badge Collection
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {achievements.map((ach) => {
                  const earned = earnedSet.has(ach.id);
                  const justEarned = !!newEarnedIds[ach.id];
                  const parchment = earned ? "bg-gradient-to-br from-yellow-50 to-white/80" : "bg-white/70";

                  return (
                    <motion.div
                      key={ach.id}
                      layout
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.35 }}
                    >
                      <Card
                        className={`p-5 rounded-2xl ${parchment} ${earned ? "shadow-xl" : "shadow-inner"} ${rarityClass(ach.rarity)}`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="relative">
                            <div
                              className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl ${earned ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white" : "bg-gray-200 text-gray-700"}`}
                            >
                              {/* Achievement icon (string) */}
                              <span className="select-none">{ach.icon}</span>
                            </div>

                            {/* flash for newly earned */}
                            <AnimatePresence>
                              {justEarned && !reduceMotion && (
                                <motion.div
                                  initial={{ scale: 0.6, opacity: 0.9 }}
                                  animate={{ scale: 1.35, opacity: 0 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.9, ease: "easeOut" }}
                                  className="absolute -inset-1 rounded-full pointer-events-none"
                                  style={{ boxShadow: "0 8px 30px rgba(255,200,80,0.25)" }}
                                />
                              )}
                            </AnimatePresence>
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-bold text-lg text-indigo-900">{ach.title}</h3>
                              <Badge className="text-xs">{ach.rarity}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">{ach.description}</p>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-indigo-700 font-semibold">
                                <Star className="w-4 h-4 text-yellow-400" />
                                <span>{ach.points_reward} pts</span>
                              </div>

                              <div className="text-sm">
                                {earned && ach.earned_at ? (
                                  <div className="text-xs text-muted-foreground">Earned {new Date(ach.earned_at).toLocaleDateString()}</div>
                                ) : (
                                  <div className="text-xs text-muted-foreground">Not earned</div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
