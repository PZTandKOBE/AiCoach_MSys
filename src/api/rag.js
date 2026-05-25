import request from '../utils/request';

/**
 * 知识库文档上传与入库 (触发 RAG 流水线)
 * @param {FormData} data 包含文件的 FormData 对象
 * @returns Promise
 */
export function uploadDocument(data) {
  return request({
    // 由于 FastAPI 被 Vite 代理到了 /api/ai/v1，会自动转发
    url: '/api/ai/v1/rag/upload', 
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/**
 * 知识检索沙盒测试
 * @param {Object} data { query: "问题", top_k: 3 }
 * @returns Promise
 */
export function sandboxQuery(data) {
  return request({
    url: '/api/ai/v1/rag/sandbox/query',
    method: 'post',
    data
  });
}