import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../src/redux/services/api';
import { loginSuccess, loginFailure, setLoading } from '../../src/redux/slices/authSlice';
import { PATH } from '../../config';

export const useLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState({});
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loginMutation, { isLoading }] = useLoginMutation();

  const validateForm = () => {
    const errors = {};
    
    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear specific field error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      dispatch(setLoading(true));
      
      const response = await loginMutation({
        email: formData.email,
        password: formData.password,
      }).unwrap();

      console.log('Login response:', response);

      // Check if login was successful
      if (response.succeeded && response.statusCode === 200) {
        dispatch(loginSuccess(response));
        // Navigate to dashboard
        navigate(PATH.DASHBOARD, { replace: true });
      } else {
        throw new Error(response.message || 'Login failed');
      }
      
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error?.data?.message || error?.message || 'Login failed. Please try again.';
      dispatch(loginFailure(errorMessage));
      setFormErrors({ submit: errorMessage });
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
    });
    setFormErrors({});
  };

  return {
    formData,
    formErrors,
    isLoading,
    handleInputChange,
    handleLogin,
    resetForm,
  };
};