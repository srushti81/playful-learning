import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

// Base animations for all buttons
const baseAnimateProps = {
  whileHover: { scale: 1.06 },
  whileTap: { scale: 0.94 },
  transition: {
    type: "spring",
    stiffness: 200,
    damping: 12
  }
};

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold " +
    "ring-offset-background transition-all duration-300 shadow-sm active:shadow-inner " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 " +
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg",
        destructive:
          "bg-red-500 text-white hover:bg-red-600 hover:shadow-lg",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground hover:shadow-md",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:shadow-lg",
        ghost:
          "hover:bg-muted/50 hover:text-primary hover:shadow-sm",
        link: "text-primary underline-offset-4 hover:underline",

        // 🎨 Kid-friendly new variants
        fun:
          "bg-pink-400 text-white hover:bg-pink-500 shadow-pink-300 hover:shadow-xl",
        bubble:
          "bg-blue-400 text-white hover:bg-blue-500 shadow-blue-300 hover:shadow-xl",
        lime:
          "bg-lime-400 text-white hover:bg-lime-500 shadow-lime-300 hover:shadow-xl",
        rainbow:
          "bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 text-white hover:brightness-110 hover:shadow-xl"
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 rounded-lg px-3",
        lg: "h-12 rounded-xl px-8 text-base",
        icon: "h-10 w-10 rounded-full"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  wiggle?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, wiggle = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <motion.div
        {...baseAnimateProps}
        animate={
          wiggle
            ? { rotate: [0, -3, 3, -3, 0] }
            : {}
        }
        transition={
          wiggle
            ? { type: "tween", duration: 0.4, repeat: Infinity, repeatDelay: 3 }
            : baseAnimateProps.transition
        }
      >
        <Comp
          ref={ref}
          className={cn(buttonVariants({ variant, size, className }))}
          {...props}
        />
      </motion.div>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
