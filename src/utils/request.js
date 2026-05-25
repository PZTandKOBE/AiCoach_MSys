import axios from 'axios';
import { ElMessage } from 'element-plus';
import { getToken, removeToken } from './auth';
import router from '../router';

const service = axios.create({
  baseURL: '', // 基础路径留空，交由 Vite 的 proxy 依据 /api/v1 或 /api/ai/v1 自动分发
  timeout: 1000000 // 设定 1000 秒超时，保障大模型生成时不会意外断开
});

// 请求拦截器：无感注入 Token
service.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('网络请求异常:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理双端数据结构与错误码
service.interceptors.response.use(
  (response) => {
    const res = response.data;

    // 逻辑分支 1: 识别 Spring Boot 的 Result<T> 包装格式 (含有 code 属性)
    if (res && res.code !== undefined) {
      if (res.code === 0 || res.code === 200) {
        return res.data; // 自动剥离外层，直接返回核心数据
      } else {
        ElMessage.error(res.message || '业务系统异常');
        return Promise.reject(new Error(res.message || 'Error'));
      }
    }

    // 逻辑分支 2: 识别 FastAPI 的原生返回 (不含 code 包装) 或文件流
    return res;
  },
  (error) => {
    console.error('接口响应异常:', error);
    const status = error.response ? error.response.status : null;
    
    if (status === 401) {
      ElMessage.error('登录凭证已过期或无效，请重新登录');
      removeToken();
      router.push('/login'); // 强制踢回登录页
    } else if (status === 403) {
      ElMessage.error('您没有权限执行此操作');
    } else if (status === 422) {
      ElMessage.error('参数校验失败，请检查提交的数据格式');
    } else {
      ElMessage.error(error.message || '网络连接异常，请稍后重试');
    }
    
    return Promise.reject(error);
  }
);

export default service;