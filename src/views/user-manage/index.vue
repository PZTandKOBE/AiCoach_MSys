<template>
  <div class="user-manage-container">
    <div class="page-header">
      <h2>C端用户管理 (User Management)</h2>
      <p class="subtitle">小程序注册用户基线数据与画像档案</p>
    </div>

    <el-card class="base-card" shadow="never">
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="searchQuery"
            placeholder="搜索用户 ID 或画像标签..."
            class="dark-input"
            clearable
            :prefix-icon="Search"
            style="width: 300px;"
          />
          <el-select v-model="filterGoal" placeholder="按健身目标筛选" class="dark-select" clearable style="width: 180px; margin-left: 15px;">
            <el-option label="极速减脂" value="fat_loss" />
            <el-option label="增肌突破" value="muscle_gain" />
            <el-option label="日常塑形" value="shaping" />
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" :icon="Refresh" @click="handleRefresh">刷新数据</el-button>
        </div>
      </div>

      <div class="table-wrapper">
        <el-table
          v-loading="loading"
          element-loading-background="rgba(20, 20, 20, 0.8)"
          :data="mockUserList"
          style="width: 100%"
          height="100%"
          class="dark-table"
        >
          <el-table-column prop="userId" label="用户标识 (OpenID)" min-width="180">
            <template #default="scope">
              <span class="user-id-text">{{ scope.row.userId }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="gender" label="性别" width="80">
            <template #default="scope">
              <span :class="scope.row.gender === 'male' ? 'text-male' : 'text-female'">
                {{ scope.row.gender === 'male' ? '男' : '女' }}
              </span>
            </template>
          </el-table-column>
          
          <el-table-column prop="age" label="年龄" width="80" />
          
          <el-table-column label="身体指标" min-width="150">
            <template #default="scope">
              <div class="body-metrics">
                <span>{{ scope.row.heightCm }}cm</span>
                <span class="divider">/</span>
                <span>{{ scope.row.weightKg }}kg</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="goal" label="健身目标" min-width="120">
            <template #default="scope">
              <el-tag size="small" :type="getGoalTagType(scope.row.goal)" effect="dark" class="goal-tag">
                {{ getGoalLabel(scope.row.goal) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="tdee" label="TDEE (kcal)" min-width="120">
            <template #default="scope">
              <span class="text-accent font-bold">{{ scope.row.tdee }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="createTime" label="注册时间" min-width="160" />
          
          <el-table-column label="操作" width="120" fixed="right">
            <template #default>
              <el-button link type="primary" size="small" class="action-btn">查看画像</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="452"
          class="dark-pagination"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Search, Refresh } from '@element-plus/icons-vue';

const searchQuery = ref('');
const filterGoal = ref('');
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);

const mockUserList = ref([
  { id: 1001, userId: 'wx_oI3xH8a2bC', age: 24, gender: 'male', heightCm: 178.5, weightKg: 76.0, goal: 'fat_loss', tdee: 2450.5, createTime: '2026-05-20 08:30:12' },
  { id: 1002, userId: 'wx_pP9zM1k4fG', age: 22, gender: 'female', heightCm: 165.0, weightKg: 52.5, goal: 'shaping', tdee: 1820.0, createTime: '2026-05-21 14:15:44' },
  { id: 1003, userId: 'wx_qW2eR5t7yU', age: 28, gender: 'male', heightCm: 182.0, weightKg: 70.0, goal: 'muscle_gain', tdee: 2800.0, createTime: '2026-05-21 19:40:05' },
  { id: 1004, userId: 'wx_mN4bV6c8xZ', age: 26, gender: 'female', heightCm: 160.0, weightKg: 65.0, goal: 'fat_loss', tdee: 1950.0, createTime: '2026-05-22 09:12:33' },
  { id: 1005, userId: 'wx_lK1jH3g5fD', age: 31, gender: 'male', heightCm: 175.0, weightKg: 85.0, goal: 'fat_loss', tdee: 2600.0, createTime: '2026-05-22 11:05:21' },
  { id: 1006, userId: 'wx_iO8pU9y7tR', age: 20, gender: 'female', heightCm: 168.0, weightKg: 50.0, goal: 'shaping', tdee: 1750.0, createTime: '2026-05-23 16:22:10' },
  { id: 1007, userId: 'wx_uY9iR4e3wQ', age: 25, gender: 'male', heightCm: 180.0, weightKg: 80.0, goal: 'muscle_gain', tdee: 2700.0, createTime: '2026-05-23 18:10:00' },
  { id: 1008, userId: 'wx_eK2oL1m4zX', age: 29, gender: 'female', heightCm: 162.0, weightKg: 58.0, goal: 'fat_loss', tdee: 1850.0, createTime: '2026-05-24 09:00:15' }
]);

const getGoalLabel = (goal) => {
  const map = { fat_loss: '极速减脂', muscle_gain: '增肌突破', shaping: '日常塑形' };
  return map[goal] || '保持健康';
};

const getGoalTagType = (goal) => {
  const map = { fat_loss: 'danger', muscle_gain: 'warning', shaping: 'info' };
  return map[goal] || 'success';
};

const handleRefresh = () => {
  loading.value = true;
  setTimeout(() => { loading.value = false; }, 600);
};
</script>

<style scoped>
/* 核心 Flex 布局：强行锁死高度，绝不溢出 */
.user-manage-container {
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

.base-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0; 
  background-color: var(--el-bg-color);
  padding: 15px 20px;
}

.table-toolbar {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

:deep(.dark-input .el-input__wrapper),
:deep(.dark-select .el-input__wrapper) {
  background-color: #080808 !important;
  border: 1px solid #333 !important;
  box-shadow: none !important;
}
:deep(.dark-input .el-input__inner),
:deep(.dark-select .el-input__inner) {
  color: #FFF !important;
}
:deep(.dark-input .el-input__wrapper.is-focus),
:deep(.dark-select .el-input__wrapper.is-focus) {
  border-color: var(--el-color-primary) !important;
}

/* 剥夺表格的外层高度控制，交由 wrapper 接管 */
.table-wrapper {
  flex: 1;
  min-height: 0;
  overflow: hidden; 
}

:deep(.el-table) {
  background-color: transparent !important;
}
:deep(.el-table th.el-table__cell) {
  background-color: #141414 !important;
  border-bottom: 1px solid #222 !important;
  color: #888;
  font-weight: 500;
}
:deep(.el-table td.el-table__cell),
:deep(.el-table tr) {
  background-color: transparent !important;
  border-bottom: 1px solid #222 !important;
  color: #ccc;
}
:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background-color: rgba(255, 255, 255, 0.03) !important;
}
:deep(.el-table::before) { display: none; }

.user-id-text {
  font-family: 'Consolas', monospace;
  color: #888;
  font-size: 13px;
}
.text-male { color: #4DA8DA; }
.text-female { color: #EE82EE; }
.body-metrics { color: #E5EAF3; }
.divider { margin: 0 6px; color: #555; }
.text-accent { color: var(--el-color-primary); }
.font-bold { font-weight: bold; }
.goal-tag { border: none; border-radius: 4px; }

.pagination-container {
  flex-shrink: 0;
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
:deep(.dark-pagination button),
:deep(.dark-pagination .el-pager li) {
  background-color: #080808 !important;
  color: #888;
  border: 1px solid #222;
  border-radius: 4px;
  margin: 0 3px;
}
:deep(.dark-pagination .el-pager li.is-active) {
  background-color: var(--el-color-primary) !important;
  color: #000 !important;
  border-color: var(--el-color-primary);
  font-weight: bold;
}
:deep(.dark-pagination .el-pagination__total),
:deep(.dark-pagination .el-pagination__jump) {
  color: #666;
}
:deep(.dark-pagination .el-input__wrapper) {
  background-color: #080808;
  border: 1px solid #333;
  box-shadow: none;
}
</style>