import React from 'react';
import { SWRConfig } from 'swr';
import axios from 'axios';

const fetcher = async (url) => {
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'An error occurred');
  }
};

const SWRProvider = ({ children }) => {
  return (
    <SWRConfig
      value={{
        fetcher,
        errorRetryCount: 3,
        errorRetryInterval: 5000,
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
        dedupingInterval: 2000,
        onError: (error, key) => {
          console.error('SWR Error:', { error, key });
          // You can add global error handling here
        },
      }}
    >
      {children}
    </SWRConfig>
  );
};

export default SWRProvider;