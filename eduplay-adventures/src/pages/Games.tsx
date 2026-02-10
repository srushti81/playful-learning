import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { User } from "@supabase/supabase-js";
import Navbar from "@/components/Navbar";
import GameCard from "@/components/GameCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Calculator,
  Beaker,
  Trophy,
  Sparkles,
  Gamepad2,
} from "lucide-react";
import { motion } from "framer-motion";
import MixtureLabGame from "../games/MixtureFix";
import SodiumWaterLab from "../games/SodiumWaterLab";
import PhotosynthesisLab from "../games/PhotosynthesisLab";
import EnglishSprintGame from "../games/EnglishSprintGame";

const mixtureFixGame = {
  id: "mixture-fix",
  title: "Mixture Fix",
  description: "Learn about mixtures and solutions in this interactive lab simulation!",
  subject: "simulation",
  grade_level: 5, // Assuming a grade level, can be adjusted
  difficulty: "medium", // Assuming difficulty, can be adjusted
  points: 100, // Assuming points, can be adjusted
  icon: null, // No specific icon provided yet
  image_url: null, // No specific image URL provided yet
};

const englishSprintGame = {
  id: "english-sprint",
  title: "English Sprint",
  description: "Master vocabulary, parts of speech, and tenses in this fast-paced English challenge!",
  subject: "english",
  grade_level: 8,
  difficulty: "medium",
  points: 180,
  icon: null,
  image_url: null,
};

const photosynthesisLabGame = {
  id: "photosynthesis-lab",
  title: "Photosynthesis Lab",
  description: "Interactive photosynthesis learning experience with drag-and-drop ingredients!",
  subject: "simulation",
  grade_level: 6,
  difficulty: "medium",
  points: 120,
  icon: null,
  image_url: null,
};

const sodiumWaterLabGame = {
  id: "sodium-water-lab",
  title: "Sodium Water Lab",
  description: "Explore the reaction of sodium with water in a safe, virtual environment!",
  subject: "simulation",
  grade_level: 7, // Adjusted for a slightly higher grade level due to chemical reactions
  difficulty: "hard", // Can be adjusted
  points: 150, // Can be adjusted
  icon: null, // No specific icon provided yet
  image_url: null, // No specific image URL provided yet
};
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const fadeIn = (delay: number) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: "easeOut" },
});

interface Game {
  id: string;
  title: string;
  description: string;
  subject: string;
  grade_level: number;
  difficulty: string;
  points: number;
  icon: string | null;
  image_url: string | null;
}

const Games = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState("all");

  // ---------------------- AUTH ------------------------
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) navigate("/auth");
      else setUser(session.user);
    };
    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) navigate("/auth");
      else setUser(session.user);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // ---------------------- FETCH GAMES ------------------------
  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("games")
        .select("*")
        .order("subject");

      if (!error) setGames([...(data || []), mixtureFixGame, sodiumWaterLabGame, photosynthesisLabGame, englishSprintGame]);
      setLoading(false);
    };

    fetchGames();
  }, []);

  // ---------------------- CATEGORY PARAM ------------------------
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const category = params.get("category");

    if (category) setSelectedSubject(category);
  }, [location.search]);

  // ---------------------- SUBJECT LIST ------------------------
  const subjects = ["all", "math", "science", "english", "social studies", "simulation"];

  const filteredGames = (() => {
    const quizGames = ["Math Maze Runner", "Planet Quest", "Geography Explorer"];
    const simulationGames = ["Mixture Fix", "Sodium Water Lab", "Photosynthesis Lab", "English Sprint"];

    const mathGames = ["Math Maze Runner"];
    const scienceGames = ["Planet Quest","Sodium Water Lab","Mixture Fix"];
    const socialStudiesGames = ["Planet Quest"];
    const englishGames: string[] = ["English Sprint"];

    if (selectedSubject === "all") return games.filter((game) => quizGames.includes(game.title) || simulationGames.includes(game.title));
    if (selectedSubject === "quiz")
      return games.filter((game) => quizGames.includes(game.title));
    if (selectedSubject === "simulation") return games.filter((game) => simulationGames.includes(game.title));

    if (selectedSubject === "math") {
      return games.filter((game) => mathGames.includes(game.title));
    }
    if (selectedSubject === "science") {
      return games.filter((game) => scienceGames.includes(game.title));
    }
    if (selectedSubject === "social studies") {
      return games.filter((game) => socialStudiesGames.includes(game.title));
    }
    if (selectedSubject === "english") {
      return games.filter((game) => englishGames.includes(game.title));
    }

    return games.filter(
      (game) => game.subject.toLowerCase() === selectedSubject
    );
  })();

  const getSubjectIcon = (subject: string) => {
    switch (subject.toLowerCase()) {
      case "math":
        return <Calculator className="h-5 w-5" />;
      case "science":
        return <Beaker className="h-5 w-5" />;
      case "english":
        return <BookOpen className="h-5 w-5" />;
      default:
        return <Trophy className="h-5 w-5" />;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />

      {/* HEADER */}
      <main className="container mx-auto px-4 py-12">
        <motion.div
          {...fadeIn(0.1)}
          className="mb-12 text-center md:text-left max-w-3xl"
        >
          <h1 className="text-5xl font-extrabold mb-3 leading-tight bg-gradient-to-r from-primary via-fun to-secondary bg-clip-text text-transparent drop-shadow-sm">
            Learning Games
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Select a category and begin your learning adventure.
          </p>
        </motion.div>

        {/* SUBJECT FILTER TABS */}
        <motion.div {...fadeIn(0.15)} className="mb-12">
          <Tabs
            value={selectedSubject}
            onValueChange={setSelectedSubject}
            className="w-full"
          >
            <TabsList className="flex flex-wrap gap-2 md:gap-3 justify-start">
              <TabsTrigger value="all" className="capitalize px-5 py-2">
                All Games
              </TabsTrigger>

              {subjects.slice(1).map((subject) => (
                <TabsTrigger
                  key={subject}
                  value={subject}
                  className="capitalize px-5 py-2 flex items-center gap-2"
                >
                  <span className="hidden sm:inline">{subject}</span>
                  <span className="sm:hidden">{getSubjectIcon(subject)}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        {/* QUIZ CATEGORY CARD */}
        <motion.div {...fadeIn(0.18)} className="mb-10">
          <Card className="border-2 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-semibold flex items-center gap-2">
                Quiz Based Games
              </CardTitle>
              <CardDescription className="text-base">
                Test your knowledge through exciting question-based games!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                size="lg"
                className="w-full justify-start gap-3 text-lg py-6"
                variant="lime"
              >
                <Link to="/games?category=quiz">
                  <Sparkles className="h-5 w-5" />
                  Explore Quiz Games
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* SIMULATION CATEGORY CARD */}
        <motion.div {...fadeIn(0.20)} className="mb-14">
          <Card className="border-2 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-semibold flex items-center gap-2">
                Simulation Games
              </CardTitle>
              <CardDescription className="text-base">
                Experience fun learning through interactive simulations!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                size="lg"
                className="w-full justify-start gap-3 text-lg py-6"
                variant="bubble"
              >
                <Link to="/games?category=simulation">
                  <Gamepad2 className="h-5 w-5" />
                  Explore Simulation Games
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* GAME GRID */}
        {loading ? (
          <motion.div
            {...fadeIn(0.22)}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-64 bg-muted animate-pulse rounded-xl shadow-sm"
              />
            ))}
          </motion.div>
        ) : filteredGames.length === 0 ? (
          <motion.div {...fadeIn(0.24)} className="text-center py-20">
            <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-3xl font-semibold mb-2">No Games Yet!</h3>
            <p className="text-muted-foreground text-lg">
              New learning adventures are coming soon.
            </p>
          </motion.div>
        ) : (
          <motion.div
            {...fadeIn(0.25)}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredGames.map((game) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <GameCard game={game} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Games;
