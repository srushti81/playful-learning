import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Medal, Award, TrendingUp, TrendingDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

interface LeaderboardEntry {
  id: string;
  full_name: string;
  points: number;
  grade: number;
  avatar_url: string | null;
  rank?: number;
  previousRank?: number;
}

export default function Leaderboard() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [filteredLeaders, setFilteredLeaders] = useState<LeaderboardEntry[]>([]);
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [risingIds, setRisingIds] = useState<Record<string, boolean>>({});
  const prevLeadersRef = useRef<LeaderboardEntry[] | null>(null);
  const reduceMotion = useReducedMotion();

  // load scoreboard
  useEffect(() => {
    loadLeaderboard();

    // realtime subscription for profiles table changes
    const channel = supabase
      .channel("leaderboard-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => {
          loadLeaderboard();
        }
      )
      .subscribe();

    return () => {
      // remove channel if library supports removeChannel
      // this matches the supabase client pattern used elsewhere in your app
      supabase.removeChannel(channel);
    };

  }, []);

  useEffect(() => {
    filterLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeFilter, leaders]);

  const loadLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, points, grade, avatar_url")
        .order("points", { ascending: false })
        .limit(100);

      if (error) throw error;

      // compute ranks and previous ranks using prevLeadersRef
      const prev = prevLeadersRef.current || [];
      const rankedData: LeaderboardEntry[] = ((data || []) as ProfileRow[]).map((entry, index: number) => {
        const prevEntry = prev.find((p) => p.id === entry.id);
        return {
          id: entry.id,
          full_name: entry.full_name,
          points: entry.points,
          grade: entry.grade,
          avatar_url: entry.avatar_url ?? null,
          rank: index + 1,
          previousRank: prevEntry?.rank,
        };
      });

      // detect rises (previous rank number exists and is greater than current rank)
      const rises: Record<string, boolean> = {};
      rankedData.forEach((e) => {
        if (e.previousRank && e.rank && e.previousRank > e.rank) {
          rises[e.id] = true;
        }
      });

      if (Object.keys(rises).length > 0) {
        // show confetti indicators for those ids briefly
        setRisingIds((s) => ({ ...s, ...rises }));
        // clear after 2s per student
        setTimeout(() => {
          setRisingIds((s) => {
            const copy = { ...s };
            Object.keys(rises).forEach((id) => delete copy[id]);
            return copy;
          });
        }, 2000);
      }

      prevLeadersRef.current = rankedData;
      setLeaders(rankedData);
      setLoading(false);
    } catch (err) {
      console.error("Error loading leaderboard:", err);
      setLoading(false);
    }
  };

  const filterLeaderboard = () => {
    if (gradeFilter === "all") {
      setFilteredLeaders(leaders);
    } else {
      const filtered = leaders.filter(
        (leader) => leader.grade === parseInt(gradeFilter)
      );
      // Re-rank filtered results
      const reranked = filtered.map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));
      setFilteredLeaders(reranked);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-10 h-10 text-yellow-400 drop-shadow-md" />;
      case 2:
        return <Medal className="w-9 h-9 text-sky-300 drop-shadow-sm" />;
      case 3:
        return <Award className="w-9 h-9 text-amber-500 drop-shadow-sm" />;
      default:
        return (
          <div className="w-10 h-10 flex items-center justify-center font-bold text-lg text-white/90 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600">
            {rank}
          </div>
        );
    }
  };

  const getRankChange = (current?: number, previous?: number) => {
    if (!previous || !current) return null;
    const change = previous - current;
    if (change > 0) {
      return (
        <div className="flex items-center gap-1 text-green-200">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm font-medium">+{change}</span>
        </div>
      );
    } else if (change < 0) {
      return (
        <div className="flex items-center gap-1 text-red-200">
          <TrendingDown className="w-4 h-4" />
          <span className="text-sm font-medium">{change}</span>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-24 flex items-center justify-center bg-gradient-to-br from-purple-100 via-indigo-50 to-pink-50">
          <div className="text-2xl font-semibold text-purple-700">Summoning the leaderboard... ✨</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 pb-12 px-4 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-indigo-900 mb-2 flex items-center justify-center gap-3">
              <Trophy className="w-10 h-10 text-yellow-400 drop-shadow-md" />
              Leaderboard
            </h1>
            <p className="text-indigo-800/80 text-lg">See how you rank in the magical ceremony ✨</p>
          </div>

          <Card className="p-6 mb-6 bg-gradient-to-br from-white/70 to-indigo-50 rounded-2xl shadow-xl">
            <div className="flex items-center gap-4">
              <label className="font-medium text-indigo-800">Filter by Grade:</label>
              <Select value={gradeFilter} onValueChange={setGradeFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Grades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  <SelectItem value="4">4th Grade</SelectItem>
                  <SelectItem value="5">5th Grade</SelectItem>
                  <SelectItem value="6">6th Grade</SelectItem>
                </SelectContent>
              </Select>

              <div className="ml-auto text-sm text-indigo-700/80 font-medium">
                {filteredLeaders.length} students
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <AnimatePresence>
              {filteredLeaders.map((leader, index) => {
                const isTop3 = (leader.rank || 100) <= 3;
                const isRankUp = !!risingIds[leader.id];
                const key = leader.id;

                // magical aura classes
                const aura =
                  leader.rank === 1
                    ? "ring-4 ring-yellow-300/40 shadow-xl"
                    : leader.rank === 2
                    ? "ring-2 ring-sky-200/35 shadow-lg"
                    : leader.rank === 3
                    ? "ring-2 ring-amber-200/30 shadow-md"
                    : "";

                return (
                  <motion.div
                    key={key}
                    layout
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, boxShadow: isTop3 ? "0 12px 30px rgba(99,102,241,0.12)" : undefined }
                    }
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  >
                    <Card
                      className={`p-4 transition-all duration-300 hover:scale-[1.01] rounded-2xl ${isTop3 ? "bg-gradient-to-br from-white/80 to-indigo-50" : "bg-white/80"
                        } ${aura}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <div className="relative">
                            <div className="absolute inset-0 rounded-full animate-pulse-slow opacity-30" />
                            {getRankIcon(leader.rank || index + 1)}
                          </div>
                        </div>

                        <div className="flex-shrink-0">
                          {leader.avatar_url ? (
                            <img src={leader.avatar_url} alt={leader.full_name} className="w-12 h-12 rounded-full object-cover" />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                              {leader.full_name?.charAt(0).toUpperCase() || "?"}
                            </div>
                          )}
                        </div>

                        <div className="flex-grow">
                          <h3 className="font-bold text-lg text-indigo-900">{leader.full_name}</h3>
                          <p className="text-sm text-indigo-800/80">Grade {leader.grade}</p>
                        </div>

                        <div className="flex items-center gap-4 mr-2">
                          {getRankChange(leader.rank, leader.previousRank)}
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-bold text-indigo-900">{leader.points}</p>
                          <p className="text-sm text-indigo-800/70">points</p>
                        </div>

                        {/* rank up confetti indicator */}
                        {isRankUp && (
                          <div className="ml-4 w-16 h-16 relative pointer-events-none">
                            {/* floating mini confetti */}
                            {[...Array(8)].map((_, i) => (
                              <motion.span
                                key={i}
                                initial={{ y: -6, opacity: 0 }}
                                animate={{ y: [ -6, 18 + Math.random() * 40 ], opacity: [1, 1, 0], rotate: Math.random() * 360 }}
                                transition={{ duration: 0.9 + Math.random() * 0.5, ease: "easeOut" }}
                                style={{
                                  position: "absolute",
                                  left: `${(i / 8) * 100}%`,
                                  top: 0,
                                  width: 6 + Math.random() * 6,
                                  height: 8 + Math.random() * 6,
                                  background: ["#FDE68A", "#FBCFE8", "#C7B2FF", "#A7F3D0"][i % 4],
                                  borderRadius: 2,
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {filteredLeaders.length === 0 && (
              <Card className="p-8 text-center rounded-2xl">
                <p className="text-indigo-800/70">No students found for this grade level.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
