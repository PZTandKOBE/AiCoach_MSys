import request from '../utils/request';

/**
 * 获取 GLM 大模型 Token 消耗大盘数据
 * @returns Promise
 */
export function getGlmUsage() {
  return request({
    url: '/api/ai/v1/sys/monitor/glm-usage',
    method: 'get'
  });
}