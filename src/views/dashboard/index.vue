<template>
  <div class="dashboard-container">
    <div class="page-header">
      <h2>运行监控大盘 (Dashboard)</h2>
      <p class="subtitle">AI 核心算力与业务数据流实时探针</p>
    </div>

    <el-row :gutter="24" class="metric-cards">
      <el-col :span="6">
        <el-card class="data-card" shadow="never">
          <div class="card-title">总调用频次 (Requests)</div>
          <div class="card-value">{{ usageData.total_requests.toLocaleString() }}</div>
          <div class="card-footer text-accent">+12.5% 较上周</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="data-card" shadow="never">
          <div class="card-title">Token 总吞吐量</div>
          <div class="card-value">{{ usageData.total_tokens.toLocaleString() }}</div>
          <div class="card-footer text-accent">+8.2% 较上周</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="data-card" shadow="never">
          <div class="card-title">全站注册用户数 (Mock)</div>
          <div class="card-value">1,428</div>
          <div class="card-footer text-accent">+45 新增</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="data-card" shadow="never">
          <div class="card-title">方案生成总数 (Mock)</div>
          <div class="card-value">3,592</div>
          <div class="card-footer text-accent">状态极佳</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="24" class="chart-row">
      <el-col :span="16">
        <el-card class="chart-card" shadow="never">
          <div class="chart-header">API 调用频次走势 (7 Days)</div>
          <div class="chart-wrapper" ref="lineChartRef"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card" shadow="never">
          <div class="chart-header">C端用户健身目标画像</div>
          <div class="chart-wrapper" ref="pieChartRef"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="24" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card" shadow="never">
          <div class="chart-header">Token 实时消耗速率 (GLM-4 / GLM-4V)</div>
          <div class="chart-wrapper" ref="barChartRef"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { getGlmUsage } from '@/api/system';

// 数据层
const usageData = ref({
  total_requests: 0,
  total_tokens: 0,
  period: 'current_session'
});

// DOM 引用
const lineChartRef = ref(null);
const pieChartRef = ref(null);
const barChartRef = ref(null);

// 图表实例引用 (用于卸载和缩放)
let lineChart = null;
let pieChart = null;
let barChart = null;

// 1. 获取真实监控数据
const fetchMonitorData = async () => {
  try {
    const res = await getGlmUsage();
    if (res) {
      usageData.value.total_requests = res.total_requests || 0;
      usageData.value.total_tokens = res.total_tokens || 0;
      usageData.value.period = res.period || 'current_session';
    }
  } catch (error) {
    console.error('拉取大盘数据失败，使用默认 0 渲染', error);
  }
};

// 2. 初始化所有 ECharts 实例
const initCharts = () => {
  // --- 线图：API 调用频次 ---
  lineChart = echarts.init(lineChartRef.value);
  lineChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#141414', borderColor: '#333', textStyle: { color: '#fff' } },
    grid: { top: 30, right: 20, bottom: 30, left: 40 },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      axisLine: { lineStyle: { color: '#333' } },
      axisLabel: { color: '#666' }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#222', type: 'dashed' } },
      axisLabel: { color: '#666' }
    },
    series: [
      {
        data: [120, 200, 150, 480, 320, 560, 420],
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#00FF66', width: 3 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 255, 102, 0.4)' },
            { offset: 1, color: 'rgba(0, 255, 102, 0.0)' }
          ])
        }
      }
    ]
  });

  // --- 饼图：目标画像 ---
  pieChart = echarts.init(pieChartRef.value);
  pieChart.setOption({
    tooltip: { trigger: 'item', backgroundColor: '#141414', borderColor: '#333', textStyle: { color: '#fff' } },
    legend: { bottom: '5%', left: 'center', textStyle: { color: '#888' } },
    color: ['#00FF66', '#00CC52', '#00993D', '#006629'], 
    series: [
      {
        name: '健身目标',
        type: 'pie',
        radius: ['45%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderColor: '#141414',
          borderWidth: 2
        },
        label: { show: false },
        data: [
          { value: 680, name: '极速减脂' },
          { value: 450, name: '增肌突破' },
          { value: 200, name: '日常塑形' },
          { value: 98, name: '伤病康复' }
        ]
      }
    ]
  });

  // --- 柱状图：Token 消耗 ---
  barChart = echarts.init(barChartRef.value);
  barChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#141414', borderColor: '#333', textStyle: { color: '#fff' } },
    grid: { top: 30, right: 20, bottom: 30, left: 50 },
    xAxis: {
      type: 'category',
      data: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
      axisLine: { lineStyle: { color: '#333' } },
      axisLabel: { color: '#666' }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#222', type: 'dashed' } },
      axisLabel: { color: '#666' }
    },
    series: [
      {
        type: 'bar',
        barWidth: '25%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00FF66' },
            { offset: 1, color: '#006629' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        data: [12500, 28000, 45000, 31000, 52000, 68000, 95000, 41000]
      }
    ]
  });
};

// 3. 窗口缩放自适应
const handleResize = () => {
  if (lineChart) lineChart.resize();
  if (pieChart) pieChart.resize();
  if (barChart) barChart.resize();
};

onMounted(async () => {
  await fetchMonitorData();
  await nextTick();
  initCharts();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (lineChart) lineChart.dispose();
  if (pieChart) pieChart.dispose();
  if (barChart) barChart.dispose();
});
</script>

<style scoped>
.dashboard-container {
  padding: 30px;
  /* 核心修改：利用百分比高度撑满父级，开启内部独立 Y 轴滚动 */
  height: 100%;
  box-sizing: border-box;
  overflow-y: auto;
  overflow-x: hidden;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h2 {
  margin: 0;
  font-size: 26px;
  color: #FFFFFF;
  font-weight: 600;
  letter-spacing: 1px;
}

.subtitle {
  margin: 8px 0 0;
  color: #666666;
  font-size: 14px;
}

/* 指标卡片 */
.metric-cards {
  margin-bottom: 24px;
}

.data-card {
  background-color: var(--el-bg-color);
  padding: 10px;
  display: flex;
  flex-direction: column;
}

.card-title {
  color: #888888;
  font-size: 14px;
  margin-bottom: 12px;
}

.card-value {
  font-size: 32px;
  font-weight: bold;
  color: #FFFFFF;
  margin-bottom: 12px;
}

.card-footer {
  font-size: 12px;
}

.text-accent {
  color: var(--el-color-primary);
}

/* 图表区域 */
.chart-row {
  margin-bottom: 24px;
}

.chart-card {
  background-color: var(--el-bg-color);
  padding: 5px;
}

.chart-header {
  color: #FFFFFF;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 20px;
  padding-left: 10px;
}

.chart-wrapper {
  width: 100%;
  height: 300px;
}
</style>