import axios from 'axios';

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('An error occurred:', error);

    return Promise.reject(error);
  },
);
