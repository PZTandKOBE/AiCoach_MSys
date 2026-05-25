import { defineStore } from 'pinia';
import { adminLogin } from '../api/auth';
import { getToken, setToken, removeToken } from '../utils/auth';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    username: '',
    roles: []
  }),
  
  actions: {
    // 登录动作
    async login(loginForm) {
      try {
        const res = await adminLogin(loginForm);
        // 根据业务系统，后端可能返回 { property1, property2 }，这里假设包含 token
        // 如果后端真实字段叫 accessToken，这里要改成 res.accessToken
        const realToken = res.token || res.property1; 
        
        this.token = realToken;
        setToken(realToken);
        return Promise.resolve(res);
      } catch (error) {
        return Promise.reject(error);
      }
    },
    
    // 登出动作
    logout() {
      this.token = null;
      this.username = '';
      this.roles = [];
      removeToken();
    }
  }
});