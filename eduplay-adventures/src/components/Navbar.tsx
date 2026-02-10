import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut,
  Home,
  Gamepad2,
  Trophy,
  User as UserIcon,
} from "lucide-react";

import mascotRobot from "@/assets/mascot-robot.png";
import { motion } from "framer-motion";

interface NavbarProps {
  user?: User;
}

const Navbar = ({ user }: NavbarProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "See you next time!",
    });
    navigate("/auth");
  };

  return (
    <motion.nav
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 10 }}
      className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50 shadow-sm"
    >
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        
        {/* Mascot + Brand */}
        <Link
          to="/"
          className="flex items-center gap-3 hover:opacity-90 transition-all"
        >
          <motion.img
            src={mascotRobot}
            alt="LearnQuest"
            className="w-11 h-11"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          <motion.span
            className="text-3xl font-extrabold bg-gradient-to-r from-primary via-fun to-pink-500 bg-clip-text text-transparent drop-shadow-sm"
            whileHover={{ scale: 1.05 }}
          >
            LearnQuest
          </motion.span>
        </Link>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-1 md:gap-3">
          
          {/* Reusable animated icon wrapper */}
          {[
            { to: "/", text: "Home", Icon: Home },
            { to: "/games", text: "Games", Icon: Gamepad2 },
            { to: "/leaderboard", text: "Leaderboard", Icon: Trophy },
            { to: "/profile", text: "Profile", Icon: UserIcon },
          ].map(({ to, text, Icon }, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.15 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <Button variant="ghost" size="sm" asChild className="gap-2">
                <Link to={to}>
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <Icon className="h-4 w-4" />
                  </motion.div>
                  <span className="hidden sm:inline">{text}</span>
                </Link>
              </Button>
            </motion.div>
          ))}

          {/* Logout Button */}
          <motion.div whileHover={{ scale: 1.15 }}>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2"
            >
              <motion.div
                whileHover={{ rotate: [0, -15, 15, 0] }}
                transition={{ duration: 0.4 }}
              >
                <LogOut className="h-4 w-4" />
              </motion.div>
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </motion.div>

        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
