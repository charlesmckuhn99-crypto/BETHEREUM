import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2 } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: '',
    organization: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(formData);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden py-12"
      style={{ backgroundColor: '#09090b' }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1684610529682-553625a1ffed?crop=entropy&cs=srgb&fm=jpg&q=85)',
          opacity: 0.15
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent" />

      <div className="relative z-10 w-full max-w-md px-6" data-testid="register-page">
        <div
          className="p-8 rounded-lg border shadow-2xl backdrop-blur-xl"
          style={{
            backgroundColor: 'rgba(18, 18, 20, 0.8)',
            borderColor: '#27272a'
          }}
        >
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Building2 className="text-blue-500" size={48} />
            </div>
            <h1
              className="text-3xl font-semibold mb-2"
              style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
            >
              Create Account
            </h1>
            <p className="text-sm" style={{ color: '#a1a1aa' }}>
              Join RepoFlow institutional platform
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="full_name" className="text-zinc-300">
                Full Name
              </Label>
              <Input
                id="full_name"
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-blue-500"
                data-testid="register-fullname"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-zinc-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-blue-500"
                data-testid="register-email"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-zinc-300">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-blue-500"
                data-testid="register-password"
              />
            </div>

            <div>
              <Label htmlFor="role" className="text-zinc-300">
                Role
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                  data-testid="register-role"
                >
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  <SelectItem value="lender">Lender</SelectItem>
                  <SelectItem value="borrower">Borrower</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="organization" className="text-zinc-300">
                Organization (Optional)
              </Label>
              <Input
                id="organization"
                type="text"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 focus:border-blue-500"
                data-testid="register-organization"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || !formData.role}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium"
              style={{
                boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
              }}
              data-testid="register-submit"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-zinc-500">Already have an account? </span>
            <Link
              to="/login"
              className="text-blue-500 hover:text-blue-400 font-medium"
              data-testid="login-link"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}