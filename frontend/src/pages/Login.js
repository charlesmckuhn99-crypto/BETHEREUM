import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2 } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: '#09090b' }}
    >
      {/* Background image with overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1684610529682-553625a1ffed?crop=entropy&cs=srgb&fm=jpg&q=85)',
          opacity: 0.15
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent" />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md px-6" data-testid="login-page">
        <div
          className="p-8 rounded-lg border shadow-2xl backdrop-blur-xl"
          style={{
            backgroundColor: 'rgba(18, 18, 20, 0.8)',
            borderColor: '#27272a'
          }}
        >
          {/* Logo and title */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Building2 className="text-blue-500" size={48} />
            </div>
            <h1
              className="text-3xl font-semibold mb-2"
              style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
            >
              RepoFlow
            </h1>
            <p className="text-sm" style={{ color: '#a1a1aa' }}>
              Institutional Repo & Securities Lending Platform
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-zinc-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-blue-500"
                placeholder="your.email@institution.com"
                data-testid="login-email"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-zinc-300">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-blue-500"
                placeholder="••••••••"
                data-testid="login-password"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium"
              style={{
                boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
              }}
              data-testid="login-submit"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </Button>
          </form>

          {/* Register link */}
          <div className="mt-6 text-center text-sm">
            <span className="text-zinc-500">Don't have an account? </span>
            <Link
              to="/register"
              className="text-blue-500 hover:text-blue-400 font-medium"
              data-testid="register-link"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}