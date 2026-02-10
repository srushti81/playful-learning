import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { Trophy, Clock, Star } from "lucide-react";
import mascotMage from "@/assets/mascot-robot.png"; // reuse mascot but theme it as mage
import { motion, AnimatePresence } from "framer-motion";
import MixtureLabGame from "../games/MixtureFix";
import SodiumWaterLab from "../games/SodiumWaterLab";
import PhotosynthesisLab from "../games/PhotosynthesisLab";
import EnglishSprintGame from "../games/EnglishSprintGame";

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Game {
  id: string;
  title: string;
  subject: string;
  difficulty: string;
  points: number;
  description: string;
}

const generateQuestions = (subject: string, difficulty: string): Question[] => {
  const questionSets: Record<string, Question[]> = {
    Math: [
      { question: "What is 15 + 28?", options: ["41", "43", "45", "47"], correctAnswer: 1 },
      { question: "What is 9 × 7?", options: ["54", "63", "72", "81"], correctAnswer: 1 },
      { question: "What is 144 ÷ 12?", options: ["11", "12", "13", "14"], correctAnswer: 1 },
      { question: "What is 25% of 80?", options: ["15", "20", "25", "30"], correctAnswer: 1 },
      { question: "What is 3² + 4²?", options: ["25", "24", "49", "7"], correctAnswer: 0 },
    ],
    Science: [
      { question: "What planet is closest to the Sun?", options: ["Venus", "Mercury", "Mars", "Earth"], correctAnswer: 1 },
      { question: "What is H2O commonly known as?", options: ["Oxygen", "Hydrogen", "Water", "Carbon"], correctAnswer: 2 },
      { question: "How many bones are in the human body?", options: ["196", "206", "216", "226"], correctAnswer: 1 },
      { question: "What gas do plants absorb?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Helium"], correctAnswer: 2 },
      { question: "What is the center of an atom called?", options: ["Electron", "Proton", "Neutron", "Nucleus"], correctAnswer: 3 },
    ],
    Language: [
      { question: "What is a synonym for 'happy'?", options: ["Sad", "Joyful", "Angry", "Tired"], correctAnswer: 1 },
      { question: "What is the plural of 'child'?", options: ["Childs", "Children", "Childes", "Child"], correctAnswer: 1 },
      { question: "Which word is a noun?", options: ["Run", "Quickly", "Table", "Beautiful"], correctAnswer: 2 },
      { question: "What is an antonym for 'hot'?", options: ["Warm", "Cold", "Cool", "Spicy"], correctAnswer: 1 },
      { question: "What punctuation ends a question?", options: ["Period", "Comma", "Question mark", "Exclamation"], correctAnswer: 2 },
    ],
    "Social Studies": [
      { question: "Who was the first US President?", options: ["Lincoln", "Washington", "Jefferson", "Adams"], correctAnswer: 1 },
      { question: "How many continents are there?", options: ["5", "6", "7", "8"], correctAnswer: 2 },
      { question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Rome"], correctAnswer: 2 },
      { question: "Which ocean is the largest?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correctAnswer: 3 },
      { question: "What year did WWII end?", options: ["1943", "1944", "1945", "1946"], correctAnswer: 2 },
    ],
  };

  return questionSets[subject] || questionSets.Math;
};

export default function GamePlay() {
  const { gameId } = useParams();
  const navigate = useNavigate();

  const [game, setGame] = useState<Game | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  const mixtureFixGame = {
    id: "mixture-fix",
    title: "Mixture Fix",
    description: "Learn about mixtures and solutions in this interactive lab simulation!",
    subject: "simulation",
    grade_level: 5,
    difficulty: "medium",
    points: 100,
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

  const sodiumWaterLabGame = {
    id: "sodium-water-lab",
    title: "Sodium Water Lab",
    description: "Explore the reaction of sodium with water in a safe, virtual environment!",
    subject: "simulation",
    grade_level: 7,
    difficulty: "hard",
    points: 150,
    icon: null,
    image_url: null,
  };

  // For answer feedback animations
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [disableAnswers, setDisableAnswers] = useState(false);

  // animation refs
  const timerPulse = useRef(false);

  useEffect(() => {
    loadGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId]);

  useEffect(() => {
    if (timeLeft > 0 && !isComplete) {
      const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isComplete) {
      finishGame();
    }
  }, [timeLeft, isComplete]);

  const loadGame = async () => {
    if (gameId === "mixture-fix") {
      setGame(mixtureFixGame);
      setLoading(false);
      return;
    }
    if (gameId === "sodium-water-lab") {
      setGame(sodiumWaterLabGame);
      setLoading(false);
      return;
    }
    if (gameId === "photosynthesis-lab") {
      setGame(photosynthesisLabGame);
      setLoading(false);
      return;
    }
    if (gameId === "english-sprint") {
      setGame(englishSprintGame);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("games")
        .select("*")
        .eq("id", gameId)
        .single();

      if (error) throw error;

      setGame(data);
      setQuestions(generateQuestions(data.subject, data.difficulty));
      setLoading(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load game",
        variant: "destructive",
      });
      navigate("/games");
    }
  };

  const handleAnswer = async (answerIndex: number) => {
    if (disableAnswers) return;
    setSelectedAnswer(answerIndex);
    setDisableAnswers(true);

    const correct = answerIndex === questions[currentQuestion].correctAnswer;
    setLastAnswerCorrect(correct);

    // immediate feedback
    if (correct) {
      setScore((s) => s + 1);
      // small celebration for correct answer
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1200);
    } else {
      // wrong answer: gentle pulse/shake handled in button class
    }

    // short pause then move to next
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((c) => c + 1);
        setSelectedAnswer(null);
        setLastAnswerCorrect(null);
        setDisableAnswers(false);
      } else {
        finishGame();
      }
    }, 900);
  };

  const finishGame = async () => {
    // mark complete, calculate results
    setIsComplete(true);
    const finalScore = Math.round((score / questions.length) * 100);
    const pointsEarned = Math.round((game?.points || 0) * (finalScore / 100));

    // animate score counting
    let start = 0;
    const duration = 800;
    const steps = 30;
    const stepTime = duration / steps;
    const increment = finalScore / steps;
    const animate = setInterval(() => {
      start += increment;
      setAnimatedScore(Math.round(Math.min(start, finalScore)));
    }, stepTime);
    setTimeout(() => clearInterval(animate), duration + 20);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Save progress
      await supabase.from("user_progress").insert({
        user_id: user.id,
        game_id: gameId,
        score: finalScore,
        completed: true,
      });

      // Check for achievements (RPC)
      await supabase.rpc("check_and_award_achievements", {
        p_user_id: user.id,
      });

      // friendly toast
      toast({
        title: "Game Complete! 🎉",
        description: `You scored ${finalScore}% and earned ${pointsEarned} points!`,
      });
    } catch (err) {
      console.error("Error saving progress:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 via-indigo-50 to-pink-50">
        <div className="text-2xl font-semibold text-purple-700">Preparing the magic...</div>
      </div>
    );
  }

  if (gameId === "mixture-fix") {
    return <MixtureLabGame />;
  }

  if (gameId === "sodium-water-lab") {
    return <SodiumWaterLab />;
  }

  if (gameId === "photosynthesis-lab") {
    return <PhotosynthesisLab />;
  }

  if (gameId === "english-sprint") {
    return <EnglishSprintGame />;
  }

  if (isComplete) {
    const finalScore = Math.round((score / questions.length) * 100);
    const pointsEarned = Math.round((game?.points || 0) * (finalScore / 100));

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
          className="max-w-md w-full"
        >
          <Card className="p-8 text-center rounded-2xl shadow-2xl bg-gradient-to-br from-white/70 to-purple-50">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.05 }}
            >
              <Trophy className="w-20 h-20 mx-auto mb-4 text-pink-500 drop-shadow-md" />
            </motion.div>

            <h2 className="text-3xl font-extrabold text-purple-800 mb-2">Magic Complete!</h2>
            <p className="text-muted-foreground mb-6">You finished the quest — well done, young wizard!</p>

            <div className="grid grid-cols-1 gap-4 text-center">
              <div className="p-4 rounded-lg bg-white/60">
                <p className="text-sm text-muted-foreground">Score</p>
                <p className="text-4xl font-bold text-purple-700">{animatedScore}%</p>
              </div>

              <div className="p-4 rounded-lg bg-white/60">
                <p className="text-sm text-muted-foreground">Points Earned</p>
                <p className="text-3xl font-bold text-pink-500">{pointsEarned} pts</p>
              </div>

              <div className="p-4 rounded-lg bg-white/60">
                <p className="text-sm text-muted-foreground">Correct Answers</p>
                <p className="text-2xl font-bold">{score} / {questions.length}</p>
              </div>
            </div>

            <div className="mt-6 flex gap-3 justify-center">
              <Button onClick={() => navigate("/games")} variant="default">Back to Games</Button>
              <Button onClick={() => window.location.reload()} variant="bubble">Play Again</Button>
            </div>
          </Card>

          {/* Decorative floating mascot */}
          <motion.img
            src={mascotMage}
            alt="Mage Mascot"
            className="w-28 h-28 absolute right-6 top-24 pointer-events-none"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
            transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
          />
        </motion.div>

        {/* Confetti burst on completion */}
        {showConfetti && (
          <div className="pointer-events-none fixed inset-0 flex items-start justify-center">
            <div className="w-full h-64 relative">
              {/* simple animated confetti using absolute spans */}
              {[...Array(24)].map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ y: -20, opacity: 0, rotate: 0, x: 0 }}
                  animate={{ y: [ -20, 220 + Math.random() * 120 ], opacity: [1, 1, 0], rotate: Math.random() * 360, x: (Math.random() - 0.5) * 400 }}
                  transition={{ duration: 1.2 + Math.random() * 0.6, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    left: `${(i / 24) * 100}%`,
                    top: 0,
                    width: 8 + Math.random() * 8,
                    height: 12 + Math.random() * 10,
                    background: ["#FDE68A", "#FCA5A5", "#C7B2FF", "#A7F3D0", "#FBCFE8"][i % 5],
                    borderRadius: 2,
                    transformOrigin: "center",
                    zIndex: 60,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // calculate progress & time labels
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeLow = timeLeft <= 30;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 p-6 overflow-hidden">
      {/* floating magical orbs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 w-72 h-72 rounded-full bg-gradient-to-br from-pink-200 to-purple-300 opacity-30 blur-3xl"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute right-0 top-16 w-60 h-60 rounded-full bg-gradient-to-br from-blue-200 to-indigo-300 opacity-25 blur-3xl"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 5, repeat: Infinity }}
      />

      <div className="max-w-4xl mx-auto pt-20 relative z-10">
        {/* Header: title, timer, score */}
        <Card className="p-6 mb-6 rounded-2xl shadow-xl bg-gradient-to-br from-white/70 to-indigo-50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-purple-800">{game?.title}</h1>
              <p className="text-sm text-muted-foreground">{game?.subject} • {game?.difficulty}</p>
            </div>

            <div className="flex items-center gap-4">
              <motion.div
                animate={timeLow ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className={`flex items-center gap-2 bg-white/60 px-3 py-2 rounded-lg border ${timeLow ? "border-pink-400" : "border-transparent"}`}
              >
                <Clock className={`w-5 h-5 ${timeLow ? "text-pink-500" : "text-indigo-500"}`} />
                <span className={`font-bold ${timeLow ? "text-pink-600" : "text-indigo-700"}`}>
                  {minutes}:{seconds.toString().padStart(2, "0")}
                </span>
              </motion.div>

              <div className="flex items-center gap-2 bg-white/60 px-3 py-2 rounded-lg">
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="font-bold text-indigo-700">{score}/{questions.length}</span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} className="h-2 rounded-full bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 shadow-sm" />
            <p className="text-xs text-muted-foreground mt-2">Question {currentQuestion + 1} of {questions.length}</p>
          </div>
        </Card>

        {/* Question Card + Animate transitions */}
        <div className="relative">
          <AnimatePresence exitBeforeEnter initial={false}>
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", stiffness: 160, damping: 18 }}
            >
              <Card className="p-8 rounded-2xl shadow-2xl bg-gradient-to-br from-white/80 to-purple-50">
                <div className="flex items-start justify-between gap-4">
                  <motion.h2 className="text-xl font-bold mb-4 text-purple-800" layout>
                    {questions[currentQuestion].question}
                  </motion.h2>

                  {/* floating mascot hint (subtle) */}
                  <motion.img
                    src={mascotMage}
                    alt="Tiny mage"
                    className="w-16 h-16"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                </div>

                <div className="space-y-3 mb-6">
                  {questions[currentQuestion].options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrect = questions[currentQuestion].correctAnswer === index;
                    const showCorrect = lastAnswerCorrect !== null; // show feedback briefly

                    // Compute dynamic classes for magical theme
                    const base = "w-full p-4 text-left rounded-lg border-2 transition-all focus:outline-none";
                    let stateClasses = "bg-white/60 border-transparent hover:scale-[1.02]";

                    if (isSelected && lastAnswerCorrect === true && isCorrect) {
                      stateClasses = "bg-gradient-to-r from-green-50 to-green-100 border-green-400 shadow-lg";
                    } else if (isSelected && lastAnswerCorrect === false && !isCorrect) {
                      stateClasses = "bg-white/60 border-pink-300 animate-shake";
                    } else if (showCorrect && isCorrect) {
                      stateClasses = "bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300";
                    }

                    return (
                      <motion.button
                        key={index}
                        onClick={() => handleAnswer(index)}
                        whileTap={{ scale: 0.98 }}
                        className={`${base} ${stateClasses}`}
                        aria-pressed={isSelected}
                        disabled={disableAnswers}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-50 text-indigo-700 font-semibold">
                            {String.fromCharCode(65 + index)}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{option}</div>
                          </div>
                          {/* show small icon feedback */}
                          {isSelected && lastAnswerCorrect !== null && lastAnswerCorrect && isCorrect && (
                            <div className="text-green-600 font-bold">✓</div>
                          )}
                          {isSelected && lastAnswerCorrect !== null && lastAnswerCorrect === false && !isCorrect && (
                            <div className="text-pink-600 font-bold">✕</div>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex justify-end">
                  <Button onClick={() => {
                    // skip question if allowed
                    if (currentQuestion < questions.length - 1) {
                      setCurrentQuestion((c) => c + 1);
                      setSelectedAnswer(null);
                      setLastAnswerCorrect(null);
                    } else {
                      finishGame();
                    }
                  }} variant="default">Skip</Button>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* transient confetti when answering correctly */}
      {showConfetti && (
        <div className="pointer-events-none fixed inset-0 z-50">
          {[...Array(18)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -10, opacity: 0, x: 0, rotate: 0 }}
              animate={{ y: 220 + Math.random() * 120, opacity: 1, x: (Math.random() - 0.5) * 300, rotate: Math.random() * 360 }}
              transition={{ duration: 1.1 + Math.random() * 0.6, ease: "easeOut" }}
              style={{
                position: "absolute",
                left: `${10 + i * 5}%`,
                top: 0,
                width: 8 + Math.random() * 8,
                height: 12 + Math.random() * 10,
                background: ["#FDE68A", "#FBCFE8", "#C7B2FF", "#A7F3D0", "#BFDBFE"][i % 5],
                borderRadius: 2,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
