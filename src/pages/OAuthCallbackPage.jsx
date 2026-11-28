import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import { notifications } from '../utils/notifications';

export const OAuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuthData } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      const refreshToken = searchParams.get('refreshToken');
      const error = searchParams.get('error');

      if (error) {
        notifications.error('Google sign-in failed. Please try again.');
        navigate('/login', { replace: true });
        return;
      }

      if (token) {
        try {
          localStorage.setItem('access_token', token);
          if (refreshToken) {
            localStorage.setItem('refresh_token', refreshToken);
          }

          // Fetch current user details
          const res = await authApi.getCurrentUser();
          setAuthData(token, refreshToken, res.data);

          navigate('/dashboard', { replace: true });
        } catch (err) {
          console.error('Failed to complete OAuth sign in:', err);
          notifications.error('We could not verify your sign-in. Please try again.');
          navigate('/login', { replace: true });
        }
      } else {
        navigate('/login', { replace: true });
      }
    };

    handleCallback();
  }, [searchParams, navigate, setAuthData]);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-300 font-medium">Completing secure sign-in...</p>
    </div>
  );
};
