import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User, Session } from "@supabase/supabase-js";
import Navbar from "@/components/Navbar";

import heroLearning from "@/assets/hero-learning.jpg";
import mascotMage from "@/assets/mascot-robot.png";

import {
  Sparkles,
  Trophy,
  Zap,
  Star,
  Gamepad2,
  BookOpen,
  Crown,
  Target,
  Map,
  Globe,
  Award,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

interface Profile {
  full_name: string;
  grade: number;
  points: number;
}

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.55, ease: "easeOut" },
  },
});

const Index = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [pointsAnimated, setPointsAnimated] = useState(0);
  const [gradeAnimated, setGradeAnimated] = useState(0);

  /* --------------------------------------
      AUTH SETUP
  -------------------------------------- */
  useEffect(() => {
    const setupAuth = async () => {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, s) => {
        setSession(s);
        setUser(s?.user ?? null);
      });

      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      return () => subscription.unsubscribe();
    };

    setupAuth();
  }, []);

  /* --------------------------------------
      LOAD PROFILE
  -------------------------------------- */
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, grade, points")
        .eq("id", user.id)
        .single();

      if (!error && data) setProfile(data);
    };

    fetchProfile();
  }, [user]);

  /* --------------------------------------
      POINT + GRADE ANIMATION
  -------------------------------------- */
  useEffect(() => {
    if (!profile) return;

    const targetPoints = profile.points || 0;
    const targetGrade = profile.grade || 4;

    if (reduceMotion) {
      setPointsAnimated(targetPoints);
      setGradeAnimated(targetGrade);
      return;
    }

    // Points
    let p = 0;
    const duration = 900;
    const steps = Math.min(45, Math.max(10, Math.floor(duration / 20)));
    const inc = Math.max(1, Math.round(targetPoints / steps));

    const t = setInterval(() => {
      p = Math.min(targetPoints, p + inc);
      setPointsAnimated(p);
      if (p >= targetPoints) clearInterval(t);
    }, duration / steps);

    // Grade
    let g = 0;
    const gSteps = 25;
    const gInc = Math.max(1, Math.round(targetGrade / gSteps));

    const tg = setInterval(() => {
      g = Math.min(targetGrade, g + gInc);
      setGradeAnimated(g);
      if (g >= targetGrade) clearInterval(tg);
    }, 20);

    return () => {
      clearInterval(t);
      clearInterval(tg);
    };
  }, [profile, reduceMotion]);

  /* ===========================================================
      GUEST LANDING PAGE (NOT LOGGED IN)
  =========================================================== */
  if (!session || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50">
        {/* HERO */}
        <div
          className="relative h-[70vh] bg-cover bg-center flex items-center justify-center"
          style={{ backgroundImage: `url(${heroLearning})` }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/70" />

          {/* Magical orbs */}
          <motion.div
            aria-hidden
            className="absolute -left-24 -top-10 w-64 h-64 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 opacity-30 blur-3xl"
            animate={{ y: reduceMotion ? 0 : [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity }}
          />
          <motion.div
            aria-hidden
            className="absolute right-8 top-8 w-52 h-52 rounded-full bg-gradient-to-br from-blue-200 to-indigo-300 opacity-25 blur-3xl"
            animate={{ y: reduceMotion ? 0 : [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
          />

          {/* HERO TEXT CONTENT */}
          <div className="relative z-10 text-center px-4 max-w-3xl">
            <motion.img
              src={mascotMage}
              alt="Mascot"
              className="w-28 h-28 mx-auto mb-4 drop-shadow-2xl"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65 }}
            />

            <motion.h1
              {...fadeIn(0.05)}
              className="text-5xl md:text-6xl font-extrabold text-white mb-4 drop-shadow-xl"
            >
              Welcome to LearnQuest!
            </motion.h1>

            <motion.p
              {...fadeIn(0.12)}
              className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed"
            >
              A magical world where learning becomes an epic adventure.  
              Play, explore, earn badges, and grow your skills—magic awaits ✨
            </motion.p>

            <motion.div {...fadeIn(0.2)}>
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="text-lg px-8 py-6 gap-2 shadow-lg hover:scale-105 transition-transform"
                variant="rainbow"
              >
                <Sparkles className="h-5 w-5" />
                Start Your Adventure
              </Button>
            </motion.div>
          </div>
        </div>

        {/* ABOUT SECTION */}
        <section className="container mx-auto px-4 py-20">
          <motion.div
            {...fadeIn(0.08)}
            className="max-w-4xl mx-auto text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 bg-gradient-to-r from-primary to-fun bg-clip-text text-transparent">
              What is LearnQuest?
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              LearnQuest is a gamified learning world designed especially for
              students in grades 4–6. Subjects like Math, Science, English, and
              Social Studies are transformed into magical lands filled with
              challenges, puzzles, games, and rewards.
            </p>
          </motion.div>

          {/* HOW IT WORKS */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-24">
            {[
              {
                title: "1. Choose Your Quest",
                desc: "Pick from different magical subjects—Math Mountains, Science Forest, English Isles and more.",
                icon: <Map className="h-10 w-10 text-primary" />,
              },
              {
                title: "2. Play & Learn",
                desc: "Solve challenges, unlock levels, and discover new concepts through fun gameplay.",
                icon: <Gamepad2 className="h-10 w-10 text-secondary" />,
              },
              {
                title: "3. Earn Rewards",
                desc: "Win points, trophies, badges, and rise on the leaderboard as you progress.",
                icon: <Trophy className="h-10 w-10 text-accent" />,
              },
            ].map((step, i) => (
              <motion.div
                key={i}
                {...fadeIn(0.1 + i * 0.05)}
                className="p-6 bg-white border rounded-2xl shadow-md hover:shadow-xl transition-shadow"
              >
                <div className="mb-4">{step.icon}</div>
                <h3 className="font-bold text-xl mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* WORLD OF LEARNQUEST */}
          <motion.div
            {...fadeIn(0.2)}
            className="max-w-4xl mx-auto text-center mb-20"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 bg-gradient-to-r from-fun to-primary bg-clip-text text-transparent">
              Welcome to the LearnQuest Universe
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              In LearnQuest, every student becomes a young explorer entering a
              magical academy. Each learning subject is a new land—Math
              Mountains, Science Forest, English Isles, and Social Studies
              Kingdoms. Your mission? Complete quests and become a Master
              Scholar.
            </p>
          </motion.div>

          {/* WHY STUDENTS LOVE IT */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-28">
            {[
              "Learning becomes exciting and effortless with fun games and rewards.",
              "Colorful visuals, animations, and magical characters keep students motivated.",
              "A sense of achievement grows as they collect points and badges.",
            ].map((reason, i) => (
              <motion.div
                key={i}
                {...fadeIn(0.25 + i * 0.05)}
                className="p-6 bg-white border rounded-2xl shadow-md hover:shadow-xl transition"
              >
                <p className="text-muted-foreground leading-relaxed">
                  {reason}
                </p>
              </motion.div>
            ))}
          </div>

          {/* MASCOT GUIDE */}
          <motion.div
            {...fadeIn(0.3)}
            className="flex items-center gap-4 max-w-md mx-auto mb-28"
          >
            <img
              src={mascotMage}
              className="w-20 h-20 drop-shadow-md rounded-full"
              alt="Mascot"
            />
            <div>
              <h3 className="font-semibold text-lg mb-1">Meet Questy!</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Questy will guide you through games, achievements, challenges,
                and exciting discoveries as you explore LearnQuest.
              </p>
            </div>
          </motion.div>
        </section>
      </div>
    );
  }

  /* ===========================================================
      AUTHENTICATED DASHBOARD
  =========================================================== */

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50">
      <Navbar user={user} />

      <main className="container mx-auto px-4 py-10">
        <motion.div {...fadeIn(0.02)} className="mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 bg-gradient-to-r from-primary via-fun to-secondary bg-clip-text text-transparent">
            Welcome back, {profile?.full_name || "Student"}! 🎉
          </h1>
          <p className="text-xl text-muted-foreground">
            Ready to continue your learning journey?
          </p>
        </motion.div>

        {/* STATS */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {/* POINTS */}
          <motion.div {...fadeIn(0.04)}>
            <Card className="border-2 hover:shadow-xl transition-shadow transform hover:-translate-y-1 rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-secondary fill-secondary" />
                  Your Points
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-secondary">
                  {pointsAnimated}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* GRADE */}
          <motion.div {...fadeIn(0.06)}>
            <Card className="border-2 hover:shadow-xl transition-shadow transform hover:-translate-y-1 rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Grade Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-primary">
                  {gradeAnimated}th
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* ACTION */}
          <motion.div {...fadeIn(0.08)}>
            <Card className="border-2 hover:shadow-xl transition-shadow transform hover:-translate-y-1 rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-fun" />
                  Keep Going!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full gap-2">
                  <Link to="/games">
                    <Gamepad2 className="h-4 w-4" />
                    Browse Games
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* QUICK START */}
        <motion.div {...fadeIn(0.1)}>
          <Card className="border-2 rounded-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-2xl">Quick Start</CardTitle>
              <CardDescription>
                Jump into learning right away!
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <Button
                  asChild
                  size="lg"
                  className="w-full justify-start gap-3"
                  variant="bubble"
                >
                  <Link to="/games">
                    <Trophy className="h-5 w-5" />
                    Explore All Games
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  className="w-full justify-start gap-3"
                  variant="fun"
                >
                  <Link to="/leaderboard">
                    <Award className="h-5 w-5" />
                    View Leaderboard
                  </Link>
                </Button>
              </div>

              {/* MASCOT HELPER */}
              <div className="flex items-center gap-4 mt-6">
                <img
                  src={mascotMage}
                  alt="Mascot"
                  className="w-16 h-16 rounded-full drop-shadow-lg"
                />
                <div>
                  <p className="font-semibold">Helper Mage</p>
                  <p className="text-sm text-muted-foreground">
                    I’ll guide you to the perfect quests based on your grade and
                    skill level!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
};

export default Index;
