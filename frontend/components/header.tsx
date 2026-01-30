"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ChevronDown, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout, isLoading } = useAuth();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold text-primary">
              Rivaah
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <div className="relative group">
              <button className="flex items-center gap-1 text-foreground/80 hover:text-foreground transition-colors font-medium">
                Tools
                <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="bg-card border border-border rounded-lg shadow-lg py-2 min-w-45">
                  <Link
                    href="/tools/budget-tracker"
                    className="block px-4 py-2 text-foreground/80 hover:text-foreground hover:bg-muted transition-colors"
                  >
                    Budget Tracker
                  </Link>
                  <Link
                    href="/tools/to-do-list"
                    className="block px-4 py-2 text-foreground/80 hover:text-foreground hover:bg-muted transition-colors"
                  >
                    To-Do List
                  </Link>
                </div>
              </div>
            </div>
            <Link
              href="/vendors"
              className="text-foreground/80 hover:text-foreground transition-colors font-medium"
            >
              Vendors
            </Link>
            <Link
              href="/patrika"
              className="text-foreground/80 hover:text-foreground transition-colors font-medium"
            >
              Patrika & Invites
            </Link>
            <Link
              href="/events"
              className="text-foreground/80 hover:text-foreground transition-colors font-medium"
            >
              Events
            </Link>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            {isLoading ? (
              <div className="w-20 h-9 bg-muted animate-pulse rounded-md" />
            ) : isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="font-medium flex items-center gap-2"
                  >
                    <Avatar className="w-7 h-7">
                      <AvatarImage
                        src={user.profile_picture || undefined}
                        alt={user.name}
                      />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    {user.name}
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login">
                <Button variant="ghost" className="font-medium">
                  Sign in
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-4">
              <div className="flex flex-col">
                <span className="text-foreground/80 font-medium mb-2">
                  Tools
                </span>
                <Link
                  href="/tools/budget-tracker"
                  className="text-foreground/60 hover:text-foreground transition-colors pl-4 py-1"
                >
                  Budget Tracker
                </Link>
                <Link
                  href="/tools/to-do-list"
                  className="text-foreground/60 hover:text-foreground transition-colors pl-4 py-1"
                >
                  To-Do List
                </Link>
              </div>
              <Link
                href="/vendors"
                className="text-foreground/80 hover:text-foreground transition-colors font-medium"
              >
                Vendors
              </Link>
              <Link
                href="/patrika"
                className="text-foreground/80 hover:text-foreground transition-colors font-medium"
              >
                Patrika & Invites
              </Link>
              <Link
                href="/events"
                className="text-foreground/80 hover:text-foreground transition-colors font-medium"
              >
                Events
              </Link>

              {/* Mobile Auth Section */}
              {isLoading ? (
                <div className="w-20 h-9 bg-muted animate-pulse rounded-md" />
              ) : isAuthenticated && user ? (
                <div className="flex flex-col gap-2 pt-2 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage
                        src={user.profile_picture || undefined}
                        alt={user.name}
                      />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-foreground font-medium">
                      {user.name}
                    </span>
                  </div>
                  <Link
                    href="/profile"
                    className="text-foreground/60 hover:text-foreground transition-colors"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-left text-destructive hover:text-destructive/80 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="ghost" className="w-fit font-medium">
                    Sign in
                  </Button>
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}