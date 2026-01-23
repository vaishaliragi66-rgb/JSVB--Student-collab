import React, { useState } from "react";
import { supabase } from "../lib/supabase";

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      /* ============ LOGIN ============ */
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        window.location.href = "/";
        return;
      }

      /* ============ SIGNUP ============ */
      if (!username) throw new Error("Username required");
      if (password.length < 6)
        throw new Error("Password must be at least 6 characters");
      if (password !== confirmPassword)
        throw new Error("Passwords do not match");

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username },
        },
      });

      if (error) throw error;

      alert("Signup successful! Please login.");
      setIsLogin(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      alert(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-purple-200">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-purple-900">
            {isLogin ? "Welcome Back 👋" : "Create Account 🚀"}
          </h1>
          <p className="text-purple-600 mt-1">
            {isLogin ? "Login to continue" : "Join the platform"}
          </p>
        </div>

        {/* Toggle */}
        <div className="flex mb-6 bg-purple-100 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              isLogin
                ? "bg-purple-600 text-white"
                : "text-purple-600"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              !isLogin
                ? "bg-purple-600 text-white"
                : "text-purple-600"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-3 bg-purple-50 border-2 border-purple-200 rounded-xl"
            />
          )}

          {/* EMAIL (ALWAYS PRESENT) */}
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 bg-purple-50 border-2 border-purple-200 rounded-xl"
          />

          {/* PASSWORD (ALWAYS PRESENT) */}
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 bg-purple-50 border-2 border-purple-200 rounded-xl"
          />

          {!isLogin && (
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-purple-50 border-2 border-purple-200 rounded-xl"
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-violet-600 text-white py-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : isLogin
              ? "Login"
              : "Create Account"}
          </button>
        </form>

        <p className="text-center text-purple-600 text-sm mt-6">
          💜 Built with Supabase Auth
        </p>
      </div>
    </div>
  );
}
