import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import useSWR from 'swr';
import axios from 'axios';
import { updateUserProfile } from '../redux/slices/authSlice';

const fetcher = async (url, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
  
  const response = await axios.get(url, config);
  return response.data.data || response.data;
};

export const useProfile = () => {
  const dispatch = useDispatch();
  const { token, user, isAuthenticated } = useSelector((state) => state.auth);
  
  const {
    data: profileData,
    error,
    isLoading,
    mutate,
    isValidating,
  } = useSWR(
    isAuthenticated && token ? [`${process.env.REACT_APP_API_BASE_URL || 'https://api.example.com/api'}/auth/profile`, token] : null,
    ([url, token]) => fetcher(url, token),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 60000, // 1 minute
      errorRetryCount: 3,
      errorRetryInterval: 5000,
      onSuccess: (data) => {
        // Update Redux store when profile data is fetched
        if (data && data !== user) {
          dispatch(updateUserProfile(data));
        }
      },
      onError: (error) => {
        console.error('Profile fetch error:', error);
      },
    }
  );

  const refreshProfile = () => {
    mutate();
  };

  const updateProfile = async (updatedData) => {
    try {
      // Optimistic update
      mutate({ ...profileData, ...updatedData }, false);
      
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      };
      
      const response = await axios.put(
        `${process.env.REACT_APP_API_BASE_URL || 'https://api.example.com/api'}/auth/profile`,
        updatedData,
        config
      );
      
      const updatedProfile = response.data.data || response.data;
      
      // Update both SWR cache and Redux store
      mutate(updatedProfile);
      dispatch(updateUserProfile(updatedProfile));
      
      return updatedProfile;
    } catch (error) {
      // Revert optimistic update on error
      mutate();
      throw error;
    }
  };

  return {
    profile: profileData || user,
    isLoading,
    error,
    isValidating,
    refreshProfile,
    updateProfile,
    isAuthenticated,
  };
};
