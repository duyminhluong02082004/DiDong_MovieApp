import axiosClient from 'axios';
import Constants from 'expo-constants';

const instance = axiosClient.create({
    baseURL: Constants.expoConfig?.extra?.BACKEND_URL,
    withCredentials: true,
});

/**
 * Replaces main `axios` instance with the custom-one.
 *
 * @param cfg - Axios configuration object.
 * @returns A promise object of a response of the HTTP request with the 'data' object already
 * destructured.
 */
// const axios = <T>(cfg: AxiosRequestConfig) => instance.request<any, T>(cfg);

// export default axios;

export default instance;
