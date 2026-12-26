import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../api/client';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register, isAuthenticated, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user?.onboardingCompleted ? '/dashboard' : '/onboarding'} replace />;
  }

  const validate = () => {
    const next = {};
    if (isRegister && form.name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (isRegister && form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    } else if (!isRegister && !form.password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        toast.success('Account created! Let’s personalize your plan.');
        navigate('/onboarding', { replace: true });
      } else {
        const loggedIn = await login({
          email: form.email.trim(),
          password: form.password,
        });
        toast.success(`Welcome back, ${loggedIn.name}!`);
        navigate(loggedIn.onboardingCompleted ? '/dashboard' : '/onboarding', {
          replace: true,
        });
      }
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  return (
    <div className="min-h-screen bg-[#0a0c0b] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link to="/" className="mb-6">
            <BrandLogo />
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f3f5f2]">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-[#8d968f]">
            {isRegister
              ? 'Start building a workout routine tailored to your week.'
              : 'Sign in to view your plan and log today’s workout.'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#242a25] bg-[#121513] p-6 sm:p-7 shadow-2xl">
          {serverError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isRegister && (
              <Input
                label="Full Name"
                name="name"
                placeholder="Alex Morgan"
                autoComplete="name"
                value={form.name}
                onChange={handleChange('name')}
                error={errors.name}
              />
            )}

            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
            />

            <Input
              label="Password"
              name="password"
              type="password"
              placeholder={isRegister ? 'At least 6 characters' : 'Enter your password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
            />

            <Button type="submit" loading={submitting} className="w-full mt-2" size="lg">
              {isRegister ? 'Create Account' : 'Log In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#8d968f]">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <Link
              to={isRegister ? '/login' : '/register'}
              className="font-medium text-[#a3e635] hover:text-[#bef264]"
            >
              {isRegister ? 'Log in' : 'Register'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
