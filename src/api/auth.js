import request from '../utils/request';

/**
 * B端管理员登录
 * @param {Object} data { username, password }
 * @returns Promise
 */
export function adminLogin(data) {
  return request({
    url: '/api/v1/auth/login/admin',
    method: 'post',
    data
  });
}