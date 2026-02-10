import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, Star } from "lucide-react";
import { motion } from "framer-motion";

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

interface GameCardProps {
  game: Game;
}

const GameCard = ({ game }: GameCardProps) => {
  const navigate = useNavigate();

  const difficultyColors = {
    easy: "bg-green-300",
    medium: "bg-yellow-300",
    hard: "bg-red-300",
  };

  const subjectColors = {
    math: "bg-blue-400",
    science: "bg-green-400",
    english: "bg-pink-400",
    "social studies": "bg-purple-400",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.04, rotate: 0.5 }}
      transition={{ type: "spring", stiffness: 200, damping: 12 }}
      className="relative"
    >
      {/* Shine / Gloss Effect */}
      <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />

      <Card className="rounded-2xl shadow-md hover:shadow-2xl transition-all border-2 overflow-hidden bg-white">
        
        {/* Subject Color Top Bar */}
        <div
          className={`h-3 ${subjectColors[game.subject.toLowerCase() as keyof typeof subjectColors] || "bg-blue-400"}`}
        />

        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <CardTitle className="text-xl font-bold text-primary mb-2 drop-shadow-sm">
                {game.title}
              </CardTitle>
              <CardDescription className="text-muted-foreground text-sm line-clamp-2">
                {game.description}
              </CardDescription>
            </div>

            {/* Floating Icon */}
            {game.icon && (
              <motion.span
                className="text-4xl"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {game.icon}
              </motion.span>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize px-3 py-1 rounded-full text-sm">
              {game.subject}
            </Badge>
            <Badge variant="outline" className="px-3 py-1 rounded-full text-sm">
              Grade {game.grade_level}
            </Badge>
            <Badge
              className={`${difficultyColors[game.difficulty.toLowerCase() as keyof typeof difficultyColors] ||
                "bg-gray-200"
                } capitalize px-3 py-1 rounded-full text-sm`}
            >
              {game.difficulty}
            </Badge>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between">
          {/* Points */}
          <div className="flex items-center gap-1 text-sm font-semibold text-yellow-600">
            <Star className="h-4 w-4 fill-yellow-500" />
            {game.points} points
          </div>

          {/* Play Button */}
          <Button
            size="sm"
            className="gap-2 rounded-full bg-primary hover:bg-primary/90 px-4 py-1.5"
            onClick={() => navigate(`/games/${game.id}`)}
          >
            <Trophy className="h-4 w-4" />
            Play Now
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default GameCard;
