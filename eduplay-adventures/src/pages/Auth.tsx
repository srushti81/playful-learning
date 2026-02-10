import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import mascotRobot from "@/assets/mascot-robot.png";
import { Rocket } from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

const signUpSchema = z.object({
  email: z.string().trim().email({ message: "Please enter a valid email" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  fullName: z.string().trim().min(2, { message: "Please enter your full name" }),
  grade: z.number().min(4).max(6),
});

const loginSchema = z.object({
  email: z.string().trim().email({ message: "Please enter a valid email" }),
  password: z.string().min(1, { message: "Password is required" }),
});

const containerVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 160, damping: 18 } },
};

const floatY = {
  animate: { y: [0, -6, 0], transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } },
};

const tabContentVariants = {
  enter: (direction = 1) => ({
    x: direction > 0 ? 30 : -30,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1, transition: { duration: 0.35, ease: "easeOut" } },
  exit: (direction = 1) => ({
    x: direction > 0 ? -30 : 30,
    opacity: 0,
    transition: { duration: 0.25, ease: "easeIn" },
  }),
};

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Tab state for animated transitions
  const [activeTab, setActiveTab] = useState<"login" | "signup" | "qr-login">("login");
  const [tabDirection, setTabDirection] = useState(1); // 1 => right, -1 => left

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup form state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [grade, setGrade] = useState("4");

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/");
      }
    };
    checkUser();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = loginSchema.safeParse({
      email: loginEmail,
      password: loginPassword,
    });

    if (!result.success) {
      toast({
        title: "Invalid input",
        description: result.error.errors[0].message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });

    if (error) {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in.",
      });
      // quick confetti-ish visual toast (you already have toast; we keep same)
      navigate("/");
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = signUpSchema.safeParse({
      email: signupEmail,
      password: signupPassword,
      fullName,
      grade: parseInt(grade),
    });

    if (!result.success) {
      toast({
        title: "Invalid input",
        description: result.error.errors[0].message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const redirectUrl = `${window.location.origin}/`;

    const { error } = await supabase.auth.signUp({
      email: signupEmail,
      password: signupPassword,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
          grade: parseInt(grade),
        },
      },
    });

    if (error) {
      if (error.message.includes("already registered")) {
        toast({
          title: "Account exists",
          description: "This email is already registered. Please try logging in instead.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Signup failed",
          description: error.message,
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Welcome to LearnQuest!",
        description: "Your account has been created. Let's start learning!",
      });
      navigate("/");
    }
    setIsLoading(false);
  };

  // helper when switching tabs to animate direction
  const onTabChange = (value: string) => {
    let newTab: "login" | "signup" | "qr-login";
    let direction: 1 | -1;

    if (value === "login") {
      newTab = "login";
      direction = -1; // Moving to login (left)
    } else if (value === "signup") {
      newTab = "signup";
      direction = 1; // Moving to signup (right)
    } else {
      newTab = "qr-login";
      // Determine direction based on current activeTab
      if (activeTab === "login") {
        direction = 1; // login -> qr-login (right)
      } else {
        direction = -1; // signup -> qr-login (left)
      }
    }

    setTabDirection(direction);
    setActiveTab(newTab);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/8 via-background to-fun/8 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative animated background shapes */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 w-72 h-72 rounded-full bg-gradient-to-br from-pink-200 to-pink-400 opacity-30 blur-3xl"
        {...floatY}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-28 top-12 w-96 h-96 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 opacity-25 blur-3xl"
        {...floatY}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 -bottom-32 w-96 h-96 rounded-full bg-gradient-to-br from-lime-200 to-lime-400 opacity-18 blur-3xl"
        {...floatY}
      />

      <motion.div
        className="w-full max-w-md z-10"
        initial="hidden"
        animate="show"
        variants={containerVariants}
      >
        {/* Header: mascot + title */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <motion.img
            src={mascotRobot}
            alt="LearnQuest Mascot"
            className="w-24 h-24 mx-auto mb-3 drop-shadow-lg"
            // gentle float
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          />

          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-primary to-fun bg-clip-text text-transparent mb-1">
            LearnQuest
          </h1>
          <p className="text-muted-foreground">Learn through fun games!</p>
        </motion.div>

        {/* Tabs (animated) */}
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-3 rounded-full bg-muted/50 p-1 mb-4 shadow-sm">
            <TabsTrigger
              value="login"
              className={`rounded-full py-2 ${
                activeTab === "login" ? "bg-white shadow-md" : "bg-transparent"
              }`}
            >
              <span className="text-sm font-semibold">Login</span>
            </TabsTrigger>
            <TabsTrigger
              value="signup"
              className={`rounded-full py-2 ${
                activeTab === "signup" ? "bg-white shadow-md" : "bg-transparent"
              }`}
            >
              <span className="text-sm font-semibold">Sign Up</span>
            </TabsTrigger>
            <TabsTrigger
              value="qr-login"
              className={`rounded-full py-2 ${
                activeTab === "qr-login" ? "bg-white shadow-md" : "bg-transparent"
              }`}
            >
              <span className="text-sm font-semibold">QR Login</span>
            </TabsTrigger>
          </TabsList>

          <div className="relative">
            <AnimatePresence initial={false} custom={tabDirection}>
              {activeTab === "login" && (
                <motion.div
                  key="login"
                  custom={tabDirection}
                  variants={tabContentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <Card className="rounded-2xl overflow-visible">
                    <CardHeader>
                      <CardTitle className="text-2xl font-bold">Welcome Back!</CardTitle>
                      <CardDescription>Login to continue your learning journey</CardDescription>
                    </CardHeader>

                    <form onSubmit={handleLogin}>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="login-email">Email</Label>
                          <Input
                            id="login-email"
                            type="email"
                            placeholder="your.email@example.com"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            required
                            className="focus:shadow-[0_0_20px_rgba(99,102,241,0.2)] transition-shadow"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="login-password">Password</Label>
                          <Input
                            id="login-password"
                            type="password"
                            placeholder="••••••"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            required
                            className="focus:shadow-[0_0_20px_rgba(234,88,153,0.12)] transition-shadow"
                          />
                        </div>
                      </CardContent>

                      <CardFooter>
                        <Button
                          type="submit"
                          className="w-full rounded-full"
                          disabled={isLoading}
                          wiggle={isLoading}
                          variant="fun"
                        >
                          {isLoading ? "Loading..." : "Login"}
                        </Button>
                      </CardFooter>
                    </form>
                  </Card>
                </motion.div>
              )}

              {activeTab === "signup" && (
                <motion.div
                  key="signup"
                  custom={tabDirection}
                  variants={tabContentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <Card className="rounded-2xl overflow-visible">
                    <CardHeader>
                      <CardTitle className="text-2xl font-bold">Join LearnQuest!</CardTitle>
                      <CardDescription>Create your account and start playing</CardDescription>
                    </CardHeader>

                    <form onSubmit={handleSignup}>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="signup-name">Full Name</Label>
                          <Input
                            id="signup-name"
                            type="text"
                            placeholder="Your Name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="focus:shadow-[0_0_20px_rgba(56,189,248,0.12)] transition-shadow"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="signup-grade">Grade</Label>
                          <select
                            id="signup-grade"
                            value={grade}
                            onChange={(e) => setGrade(e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-shadow focus:shadow-[0_0_20px_rgba(34,197,94,0.12)]"
                            required
                          >
                            <option value="4">4th Grade</option>
                            <option value="5">5th Grade</option>
                            <option value="6">6th Grade</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="signup-email">Email</Label>
                          <Input
                            id="signup-email"
                            type="email"
                            placeholder="your.email@example.com"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            required
                            className="focus:shadow-[0_0_20px_rgba(168,85,247,0.12)] transition-shadow"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="signup-password">Password</Label>
                          <Input
                            id="signup-password"
                            type="password"
                            placeholder="At least 6 characters"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            required
                            className="focus:shadow-[0_0_20px_rgba(249,115,22,0.12)] transition-shadow"
                          />
                        </div>
                      </CardContent>

                      <CardFooter>
                        <Button
                          type="submit"
                          className="w-full rounded-full flex items-center justify-center gap-2"
                          disabled={isLoading}
                          wiggle={isLoading}
                          variant="bubble"
                        >
                          <Rocket className="mr-1 h-4 w-4" />
                          {isLoading ? "Creating Account..." : "Start Learning!"}
                        </Button>
                      </CardFooter>
                    </form>
                  </Card>
                </motion.div>
              )}

              {activeTab === "qr-login" && (
                <motion.div
                  key="qr-login"
                  custom={tabDirection}
                  variants={tabContentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <Card className="rounded-2xl overflow-visible">
                    <CardHeader>
                      <CardTitle className="text-2xl font-bold">QR Code Login</CardTitle>
                      <CardDescription>Scan the QR code with your device to log in</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center items-center h-64">
                      {/* QR Code will be rendered here */}
                      <p className="text-muted-foreground">QR Code Placeholder</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Tabs>
      </motion.div>

      {/* subtle "confetti" shapes that animate in on signup success could be added here later */}
    </div>
  );
};

export default Auth;
