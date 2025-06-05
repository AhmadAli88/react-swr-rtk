import useSWR from "swr";
import axios from "axios";

// Default fetcher function
const fetcher = async (url, token) => {
  const config = {
    headers: {},
  };
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  const response = await axios.get(url, config);
  return response.data;
};

// Custom SWR hook with authentication
export const useAuthenticatedSWR = (url, token, options = {}) => {
  return useSWR(
    token ? [url, token] : null,
    ([url, token]) => fetcher(url, token),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 5000,
      ...options,
    }
  );
};

// Custom hooks for common use cases
export const useUserProfile = (userId, token) => {
  return useAuthenticatedSWR(
    userId ? `/api/users/${userId}` : null,
    token,
    {
      revalidateOnMount: true,
    }
  );
};

export const usePostList = (page = 1, limit = 10) => {
  return useSWR(
    `/api/posts?page=${page}&limit=${limit}`,
    fetcher,
    {
      revalidateOnFocus: false,
    }
  );
};

export const usePostDetail = (postId) => {
  return useSWR(
    postId ? `/api/posts/${postId}` : null,
    fetcher
  );
};

// Real-time data hook with SWR
export const useRealTimeData = (endpoint, refreshInterval = 5000) => {
  return useSWR(endpoint, fetcher, {
    refreshInterval,
    revalidateOnFocus: true,
  });
};