<template>
  <div class="login-container" ref="vantaRef">
    <div class="glass-box">
      <div class="login-header">
        <h2>系统登录</h2>
        <p>AI 健身饮食智能教练运营后台</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入管理员账号"
            :prefix-icon="User"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入管理员密码"
            :prefix-icon="Lock"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-button
          :loading="loading"
          type="primary"
          class="submit-btn"
          size="large"
          @click="handleLogin"
        >
          登 录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';
import { User, Lock } from '@element-plus/icons-vue';

// 引入 Three.js 和 Vanta.js 的 Net 效果
import * as THREE from 'three';
import NET from 'vanta/src/vanta.net';

const router = useRouter();
const userStore = useUserStore();

// 背景特效引用
const vantaRef = ref(null);
let vantaEffect = null;

// 表单与交互状态
const loginFormRef = ref(null);
const loading = ref(false);
const loginForm = ref({
  username: '',
  password: ''
});

// Element Plus 校验规则
const loginRules = {
  username: [{ required: true, message: '账号不能为空', trigger: 'blur' }],
  password: [{ required: true, message: '密码不能为空', trigger: 'blur' }]
};

// 核心登录业务逻辑
const handleLogin = async () => {
  if (!loginFormRef.value) return;
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await userStore.login(loginForm.value);
        // 登录成功，路由放行，前往数据大盘
        router.push('/dashboard');
      } catch (error) {
        console.error('Login Failed:', error);
      } finally {
        loading.value = false;
      }
    }
  });
};

// 组件挂载时初始化 3D 背景 (完美复刻你的专属参数)
onMounted(() => {
  vantaEffect = NET({
    el: vantaRef.value,
    THREE: THREE, // 必须显式传入 THREE 对象
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
    minHeight: 200.00,
    minWidth: 200.00,
    scale: 1.00,
    scaleMobile: 1.00,
    color: 0xff1d,        // 你的原版参数：高亮荧光绿
    backgroundColor: 0x0  // 你的原版参数：极致纯黑
  });
});

// 组件销毁时释放 WebGL 内存，防止内存泄漏
onBeforeUnmount(() => {
  if (vantaEffect) {
    vantaEffect.destroy();
  }
});
</script>

<style scoped>
/* 撑满全屏的底层容器 */
.login-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

/* 极致毛玻璃面板设计 */
.glass-box {
  width: 420px;
  padding: 45px 40px;
  background: rgba(20, 20, 20, 0.45); /* 极暗灰底色加高透明度 */
  backdrop-filter: blur(16px);       /* 核心：高斯模糊 */
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08); /* 微弱的边缘高光模拟厚度 */
  border-radius: 20px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.6);
  z-index: 10; /* 确保毛玻璃在 3D 背景之上 */
}

.login-header {
  text-align: center;
  margin-bottom: 35px;
}

.login-header h2 {
  margin: 0;
  font-size: 28px;
  color: #FFFFFF;
  letter-spacing: 3px;
  font-weight: 600;
}

.login-header p {
  margin: 12px 0 0;
  font-size: 14px;
  color: #888888;
}

.login-form {
  margin-top: 20px;
}

/* 穿透修改 Element Plus 输入框，剥离默认边框，融入暗黑体系 */
:deep(.el-input__wrapper) {
  background-color: rgba(0, 0, 0, 0.4) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
  padding: 0 15px;
}

:deep(.el-input__wrapper:hover),
:deep(.el-input__wrapper.is-focus) {
  border-color: var(--el-color-primary) !important;
  box-shadow: 0 0 8px rgba(0, 255, 102, 0.2) !important;
}

:deep(.el-input__inner) {
  color: #FFFFFF !important;
  height: 45px;
}

/* 按钮样式微调 */
.submit-btn {
  width: 100%;
  margin-top: 15px;
  height: 48px;
  border-radius: 8px;
  font-size: 16px;
  letter-spacing: 5px;
}
</style>