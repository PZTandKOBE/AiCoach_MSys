import request from '../utils/request';

// 获取指定场景当前激活的 Prompt 版本
export function getActivePrompt(sceneCode) {
  return request({
    url: `/api/v1/admin/prompts/active/${sceneCode}`,
    method: 'get'
  });
}

// 获取指定场景的 Prompt 历史版本列表
export function getPromptHistory(sceneCode) {
  return request({
    url: `/api/v1/admin/prompts/history/${sceneCode}`,
    method: 'get'
  });
}

// 保存并生成新版本的 Prompt
export function saveNewVersion(data) {
  return request({
    url: '/api/v1/admin/prompts/save',
    method: 'post',
    data
  });
}

// 切换并激活指定历史版本
export function setActiveVersion(id, sceneCode) {
  return request({
    url: `/api/v1/admin/prompts/set-active/${id}`,
    method: 'post',
    params: { sceneCode }
  });
}