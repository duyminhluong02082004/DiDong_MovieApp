import axiosClient from 'axios';

const instance = axiosClient.create({
    baseURL: process.env.BACKEND_URL as string,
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
