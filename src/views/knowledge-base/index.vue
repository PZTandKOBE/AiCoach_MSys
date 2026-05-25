<template>
  <div class="rag-container">
    <div class="page-header">
      <h2>RAG 知识库管理与沙盒</h2>
      <p class="subtitle">健身饮食本土化理论库 (FAISS Vector Store)</p>
    </div>

    <el-row :gutter="24" class="main-row">
      <el-col :span="14" class="flex-col">
        <el-card class="base-card doc-card" shadow="never">
          <div class="card-header">
            <span>本地知识文档集</span>
            <el-upload
              action="#"
              :http-request="handleUpload"
              :show-file-list="false"
              accept=".pdf,.txt"
            >
              <el-button type="primary" :loading="uploading" :icon="Upload">
                上传并入库
              </el-button>
            </el-upload>
          </div>

          <div v-if="uploadStatus.show" class="upload-pipeline">
            <el-steps :active="uploadStatus.step" finish-status="success" align-center>
              <el-step title="文件解析" description="PyMuPDF 提取纯文本" />
              <el-step title="语义切片" description="LangChain Chunking" />
              <el-step title="向量化入库" description="GLM Embedding -> FAISS" />
            </el-steps>
            <div class="pipeline-result" v-if="uploadStatus.step === 3">
              <span class="text-accent">入库成功！</span>
              本次生成切片(Chunks): {{ uploadStatus.chunks }} | 耗时: {{ uploadStatus.time }}ms
            </div>
          </div>

          <div class="table-wrapper">
            <el-table :data="mockDocList" style="width: 100%" height="100%" class="dark-table" :show-header="true">
              <el-table-column prop="name" label="文档名称" min-width="200" />
              <el-table-column prop="type" label="类型" width="80">
                <template #default="scope">
                  <el-tag size="small" type="info" effect="dark">{{ scope.row.type }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default>
                  <span class="text-accent">已向量化</span>
                </template>
              </el-table-column>
              <el-table-column prop="date" label="入库时间" width="160" />
            </el-table>
          </div>
        </el-card>
      </el-col>

      <el-col :span="10" class="flex-col">
        <el-card class="base-card sandbox-card" shadow="never">
          <div class="card-header">
            <span>向量检索测试沙盒</span>
          </div>
          
          <div class="sandbox-form">
            <el-input
              v-model="sandboxForm.query"
              type="textarea"
              :rows="3"
              placeholder="输入测试问题，例如：减脂期晚上能吃碳水吗？"
              resize="none"
              class="dark-textarea"
            />
            <div class="sandbox-controls">
              <div class="slider-block">
                <span class="label">Top-K (召回片段数): {{ sandboxForm.top_k }}</span>
                <el-slider v-model="sandboxForm.top_k" :min="1" :max="10" :show-tooltip="false" />
              </div>
              <el-button type="primary" :loading="searching" @click="handleSandboxQuery" :icon="Search">
                精准检索
              </el-button>
            </div>
          </div>

          <div class="sandbox-results" v-loading="searching" element-loading-background="rgba(20, 20, 20, 0.8)">
            <div v-if="searchResults.length === 0 && !searching" class="empty-state">
              等待检索指令...
            </div>
            <div v-for="(item, index) in searchResults" :key="index" class="result-chunk">
              <div class="chunk-header">
                <span class="chunk-index">Chunk #{{ index + 1 }}</span>
                <span class="chunk-score">L2 Score: <span class="text-accent">{{ item.score.toFixed(4) }}</span></span>
              </div>
              <div class="chunk-content">{{ item.content }}</div>
            </div>
            <div class="search-time" v-if="searchTime > 0">
              检索耗时: <span class="text-accent">{{ searchTime }}ms</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Upload, Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { uploadDocument, sandboxQuery } from '@/api/rag';

const uploading = ref(false);
const uploadStatus = ref({ show: false, step: 0, chunks: 0, time: 0 });

const mockDocList = ref([
  { name: '中国居民膳食指南(2022).pdf', type: 'PDF', date: '2026-05-20 10:30' },
  { name: '本土化极速减脂理论手册.txt', type: 'TXT', date: '2026-05-21 14:15' },
  { name: '常见食物卡路里与宏量营养素对照表.pdf', type: 'PDF', date: '2026-05-22 09:00' },
  { name: '科学增肌训练指北.pdf', type: 'PDF', date: '2026-05-22 14:20' }
]);

const handleUpload = async (options) => {
  const file = options.file;
  const formData = new FormData();
  formData.append('file', file);
  uploading.value = true;
  uploadStatus.value = { show: true, step: 1, chunks: 0, time: 0 };

  try {
    setTimeout(() => { uploadStatus.value.step = 2; }, 800);
    const res = await uploadDocument(formData);
    uploadStatus.value.step = 3;
    uploadStatus.value.chunks = res.chunks_created || 0;
    uploadStatus.value.time = res.time_cost_ms || 0;
    ElMessage.success('知识库文档入库成功！');
    mockDocList.value.unshift({ name: file.name, type: file.name.split('.').pop().toUpperCase(), date: new Date().toLocaleString() });
  } catch (error) {
    uploadStatus.value.show = false;
  } finally {
    uploading.value = false;
  }
};

const sandboxForm = ref({ query: '减脂期晚上能吃碳水吗？', top_k: 3 });
const searching = ref(false);
const searchResults = ref([]);
const searchTime = ref(0);

const handleSandboxQuery = async () => {
  if (!sandboxForm.value.query.trim()) return ElMessage.warning('请输入检索问题');
  searching.value = true;
  searchResults.value = [];
  searchTime.value = 0;
  
  try {
    const res = await sandboxQuery({ query: sandboxForm.value.query, top_k: sandboxForm.value.top_k });
    searchResults.value = res.results || [];
    searchTime.value = res.time_cost_ms || 0;
  } catch (error) {
  } finally {
    searching.value = false;
  }
};
</script>

<style scoped>
.rag-container {
  padding: 24px;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.page-header {
  flex-shrink: 0;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #FFFFFF;
  font-weight: 600;
}

.subtitle {
  margin: 6px 0 0;
  color: #666666;
  font-size: 14px;
}

.main-row {
  flex: 1;
  min-height: 0; 
}
.flex-col {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.base-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background-color: var(--el-bg-color);
  padding: 15px 20px;
}

.card-header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #FFFFFF;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.text-accent { color: var(--el-color-primary); }

.upload-pipeline {
  flex-shrink: 0;
  background-color: #0d0d0d;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 15px;
  border: 1px solid rgba(0, 255, 102, 0.1);
}
.pipeline-result {
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  color: #E5EAF3;
}

.table-wrapper {
  flex: 1;
  min-height: 0;
}

:deep(.el-table) { background-color: transparent !important; }
:deep(.el-table th.el-table__cell) { background-color: #0d0d0d !important; border-bottom: 1px solid #222 !important; color: #888; }
:deep(.el-table td.el-table__cell), :deep(.el-table tr) { background-color: transparent !important; border-bottom: 1px solid #222 !important; color: #ccc; }
:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) { background-color: rgba(255, 255, 255, 0.03) !important; }
:deep(.el-table::before) { display: none; }

.sandbox-form {
  flex-shrink: 0;
  margin-bottom: 15px;
}
:deep(.dark-textarea .el-textarea__inner) {
  background-color: #0d0d0d; border: 1px solid #333; color: #fff; box-shadow: none; padding: 12px;
}
:deep(.dark-textarea .el-textarea__inner:focus) { border-color: var(--el-color-primary); }

.sandbox-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
}
.slider-block { width: 60%; }
.slider-block .label { font-size: 13px; color: #888; }
:deep(.el-slider__bar) { background-color: var(--el-color-primary); }
:deep(.el-slider__button) { border-color: var(--el-color-primary); background-color: #000; }
:deep(.el-slider__runway) { background-color: #333; }

/* 沙盒内容区独立滑动 */
.sandbox-results {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background-color: #0d0d0d;
  border-radius: 12px;
  padding: 15px;
  border: 1px solid #222;
  position: relative;
}
.empty-state {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #555; font-size: 14px; letter-spacing: 1px;
}
.result-chunk {
  background-color: #1a1a1a; border-left: 3px solid var(--el-color-primary); padding: 12px 15px; margin-bottom: 12px; border-radius: 4px;
}
.chunk-header { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; color: #888; }
.chunk-content { font-size: 14px; line-height: 1.6; color: #ccc; word-break: break-all; }
.search-time { text-align: right; font-size: 12px; color: #666; margin-top: 15px; }
</style>