<template>
  <div class="prompt-lab-container">
    <div class="page-header">
      <div class="header-left">
        <h2>提示词工程实验室 (Prompt Lab)</h2>
        <p class="subtitle">AI 角色预设与结构化输出动态调优</p>
      </div>
      <div class="header-right">
        <el-radio-group v-model="currentScene" @change="fetchActivePrompt" size="large" class="dark-radio">
          <el-radio-button label="workout">训练方案引擎</el-radio-button>
          <el-radio-button label="diet">饮食方案引擎</el-radio-button>
          <el-radio-button label="vision">视觉热量分析</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <el-row :gutter="24" class="lab-workspace">
      <el-col :span="12" class="flex-col">
        <el-card class="editor-card" shadow="never" v-loading="loading" element-loading-background="rgba(20, 20, 20, 0.8)">
          <div class="card-header">
            <span>参数配置区 <el-tag size="small" type="success" effect="dark" v-if="promptForm.version">v{{ promptForm.version }} (Active)</el-tag></span>
            <div class="header-actions">
              <el-button type="info" size="small" @click="openHistory" :icon="Clock" class="history-btn">历史版本</el-button>
              <el-button type="primary" size="small" @click="handleSavePrompt" :icon="DocumentChecked">保存并发布</el-button>
            </div>
          </div>

          <div class="scroll-form-wrapper">
            <el-form label-position="top" :model="promptForm" class="dark-form">
              <el-form-item label="System Prompt (系统角色与护栏限制)">
                <el-input v-model="promptForm.systemPrompt" type="textarea" :rows="5" class="mono-textarea" />
              </el-form-item>
              <el-form-item label="User Template (用户输入模板，使用 {{var}} 占位)">
                <el-input v-model="promptForm.userTemplate" type="textarea" :rows="4" class="mono-textarea" />
              </el-form-item>
              <el-form-item label="JSON Schema (结构化输出约束)">
                <el-input v-model="promptForm.jsonSchema" type="textarea" :rows="5" class="mono-textarea json-textarea" />
              </el-form-item>
              <el-form-item label="模型发散度 (Temperature)">
                <div class="temp-slider-box">
                  <el-slider v-model="promptForm.temperature" :min="0" :max="1" :step="0.01" :show-input="true" />
                  <span class="temp-desc">值越低越严谨，值越高越有创造力</span>
                </div>
              </el-form-item>
            </el-form>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12" class="flex-col">
        <el-card class="simulator-card" shadow="never">
          <div class="card-header">
            <span>实时组装预览 (Simulator)</span>
            <el-switch v-model="showMockData" active-text="注入测试变量" inactive-text="查看原始模板" />
          </div>

          <div class="mock-data-panel" v-if="showMockData">
            <div class="mock-title">模拟 C 端画像数据传入：</div>
            <el-row :gutter="10">
              <el-col :span="8">
                <el-input v-model="mockData.height" placeholder="height" size="small"><template #prepend>身高</template></el-input>
              </el-col>
              <el-col :span="8">
                <el-input v-model="mockData.weight" placeholder="weight" size="small"><template #prepend>体重</template></el-input>
              </el-col>
              <el-col :span="8">
                <el-input v-model="mockData.goal" placeholder="goal" size="small"><template #prepend>目标</template></el-input>
              </el-col>
            </el-row>
          </div>

          <div class="preview-terminal">
            <div class="terminal-header">
              <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
              <span class="title">Final Request Payload Preview</span>
            </div>
            <pre class="terminal-body"><code>{{ assembledPayload }}</code></pre>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-drawer
      v-model="historyVisible"
      :title="`[${currentScene}] 版本历史记录`"
      size="450px"
      class="dark-drawer"
    >
      <el-table
        v-loading="historyLoading"
        element-loading-background="rgba(20, 20, 20, 0.8)"
        :data="historyList"
        class="dark-table"
        style="width: 100%"
      >
        <el-table-column label="版本号" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.isActive ? 'success' : 'info'" effect="dark" size="small">v{{ scope.row.version }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发布时间" min-width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button v-if="!scope.row.isActive" link type="primary" size="small" @click="handleSetActive(scope.row)">
              回滚激活
            </el-button>
            <span v-else class="active-text">当前使用</span>
          </template>
        </el-table-column>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { DocumentChecked, Clock } from '@element-plus/icons-vue';
import { getActivePrompt, saveNewVersion, getPromptHistory, setActiveVersion } from '@/api/prompt';

const loading = ref(false);
const currentScene = ref('workout');

const promptForm = ref({
  id: null,
  sceneCode: '',
  systemPrompt: '你是一名专业的 AI 健身教练。',
  userTemplate: '当前用户的基本信息如下：\n身高：{{height}}cm\n体重：{{weight}}kg\n健身目标：{{goal}}',
  jsonSchema: '{\n  "type": "object",\n  "properties": {\n    "plan": { "type": "string" }\n  }\n}',
  temperature: 0.2,
  version: null
});

const showMockData = ref(true);
const mockData = ref({ height: '178', weight: '75', goal: '极速减脂' });

const historyVisible = ref(false);
const historyLoading = ref(false);
const historyList = ref([]);

const assembledPayload = computed(() => {
  let userContent = promptForm.value.userTemplate || '';
  if (showMockData.value) {
    for (const [key, value] of Object.entries(mockData.value)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      userContent = userContent.replace(regex, value || `[缺少${key}]`);
    }
  }
  const payload = {
    model: "glm-4",
    temperature: promptForm.value.temperature,
    messages: [
      { role: "system", content: promptForm.value.systemPrompt },
      { role: "user", content: userContent }
    ],
    ...(promptForm.value.jsonSchema && {
      response_format: { type: "json_object", schema: validateJSON(promptForm.value.jsonSchema) ? JSON.parse(promptForm.value.jsonSchema) : "Invalid JSON" }
    })
  };
  return JSON.stringify(payload, null, 2);
});

const validateJSON = (str) => { try { JSON.parse(str); return true; } catch (e) { return false; } };

const fetchActivePrompt = async () => {
  loading.value = true;
  try {
    const res = await getActivePrompt(currentScene.value);
    if (res) {
      promptForm.value = { ...res, temperature: res.temperature !== undefined ? res.temperature : 0.2 };
    } else {
      promptForm.value.id = null; promptForm.value.version = null;
      ElMessage.info('当前场景暂无已发布的 Prompt');
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

const handleSavePrompt = async () => {
  if (!validateJSON(promptForm.value.jsonSchema) && promptForm.value.jsonSchema.trim() !== '') return ElMessage.error('JSON Schema 格式错误');
  try {
    loading.value = true;
    const payload = { ...promptForm.value, sceneCode: currentScene.value };
    delete payload.id; delete payload.version;
    await saveNewVersion(payload);
    ElMessage.success('提示词新版本已发布生效！');
    await fetchActivePrompt();
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

const openHistory = async () => {
  historyVisible.value = true; historyLoading.value = true; historyList.value = [];
  try {
    const res = await getPromptHistory(currentScene.value);
    historyList.value = res || [];
  } catch (error) {
  } finally {
    historyLoading.value = false;
  }
};

const handleSetActive = (row) => {
  ElMessageBox.confirm(`确定回滚至 v${row.version} 吗？`, '操作确认', { confirmButtonText: '强制回滚', cancelButtonText: '取消', type: 'warning', customClass: 'dark-message-box' })
  .then(async () => {
    try {
      loading.value = true;
      await setActiveVersion(row.id, currentScene.value);
      ElMessage.success(`版本 v${row.version} 激活成功！`);
      historyVisible.value = false;
      await fetchActivePrompt();
    } catch (error) {
    } finally {
      loading.value = false;
    }
  }).catch(() => {});
};

onMounted(() => { fetchActivePrompt(); });
</script>

<style scoped>
/* 锁死外围高度 */
.prompt-lab-container {
  padding: 24px;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.page-header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
}

.page-header h2 { margin: 0; font-size: 24px; color: #FFFFFF; font-weight: 600; }
.subtitle { margin: 6px 0 0; color: #666666; font-size: 14px; }

:deep(.dark-radio .el-radio-button__inner) { background-color: #141414; border-color: #333; color: #888; }
:deep(.dark-radio .el-radio-button__original-radio:checked + .el-radio-button__inner) { background-color: rgba(0, 255, 102, 0.1); border-color: var(--el-color-primary); color: var(--el-color-primary); box-shadow: -1px 0 0 0 var(--el-color-primary); }

.lab-workspace {
  flex: 1;
  min-height: 0;
}
.flex-col {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.editor-card, .simulator-card {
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

.header-actions { display: flex; gap: 10px; }
.history-btn { background-color: #222; border-color: #333; color: #ccc; }
.history-btn:hover { background-color: #333; color: #fff; border-color: #555; }

/* 左侧表单区域允许内部滚动 */
.scroll-form-wrapper {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 5px;
}

:deep(.dark-form .el-form-item__label) { color: #AAAAAA; font-weight: 500; }
:deep(.mono-textarea .el-textarea__inner) { font-family: 'Fira Code', 'Consolas', monospace; background-color: #080808; border: 1px solid #333; color: #E5EAF3; padding: 12px; }
:deep(.mono-textarea .el-textarea__inner:focus) { border-color: var(--el-color-primary); }
:deep(.json-textarea .el-textarea__inner) { color: #B3FFD1; }

.temp-slider-box { width: 100%; }
.temp-desc { font-size: 12px; color: #666; display: block; margin-top: 5px; }

.mock-data-panel {
  flex-shrink: 0;
  background-color: #080808; padding: 15px; border-radius: 8px; margin-bottom: 15px; border: 1px dashed #333;
}
.mock-title { font-size: 13px; color: #888; margin-bottom: 10px; }
:deep(.mock-data-panel .el-input-group__prepend) { background-color: #141414; color: #888; border-color: #333; }
:deep(.mock-data-panel .el-input__wrapper) { background-color: #000; border-color: #333; }

/* 右侧终端区接管剩余空间，并开启滚动 */
.preview-terminal {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: #000000;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #222;
}

.terminal-header {
  flex-shrink: 0;
  background-color: #1A1A1A; padding: 10px 15px; display: flex; align-items: center; border-bottom: 1px solid #333;
}
.dot { width: 12px; height: 12px; border-radius: 50%; margin-right: 8px; }
.red { background-color: #FF5F56; } .yellow { background-color: #FFBD2E; } .green { background-color: #27C93F; }
.terminal-header .title { margin-left: 10px; color: #888; font-size: 12px; font-family: monospace; }

.terminal-body {
  flex: 1;
  overflow-y: auto;
  margin: 0; padding: 15px; color: #00FF66; font-family: 'Consolas', monospace; font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-wrap: break-word;
}
.terminal-body::-webkit-scrollbar { width: 6px; }
.terminal-body::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }

:deep(.dark-drawer .el-drawer__header) { margin-bottom: 0; padding-bottom: 15px; border-bottom: 1px solid #333; color: #fff; font-weight: 600; }
:deep(.dark-drawer .el-drawer__body) { background-color: #0d0d0d; padding: 0; }
:deep(.dark-table) { background-color: transparent !important; }
:deep(.dark-table th.el-table__cell) { background-color: #141414 !important; border-bottom: 1px solid #222 !important; color: #888; }
:deep(.dark-table td.el-table__cell), :deep(.dark-table tr) { background-color: transparent !important; border-bottom: 1px solid #222 !important; color: #ccc; }
:deep(.dark-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) { background-color: rgba(255, 255, 255, 0.03) !important; }
:deep(.dark-table::before) { display: none; }
.active-text { color: #666; font-size: 12px; }
</style>

<style>
.dark-message-box { background-color: #141414 !important; border: 1px solid #333 !important; }
.dark-message-box .el-message-box__title, .dark-message-box .el-message-box__content { color: #E5EAF3 !important; }
.dark-message-box .el-message-box__headerbtn .el-message-box__close { color: #888 !important; }
</style>