<template>
  <el-container class="layout-container">
    <el-aside width="240px" class="aside-menu">
      <div class="logo-area">
        <span class="logo-text">AI <span class="text-accent">COACH</span></span>
      </div>
      
      <el-menu
        :default-active="route.path"
        class="el-menu-vertical"
        background-color="#141414"
        text-color="#888888"
        active-text-color="#00FF66"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataLine /></el-icon>
          <span>数据大盘监控</span>
        </el-menu-item>
        
        <el-menu-item index="/knowledge-base">
          <el-icon><Document /></el-icon>
          <span>RAG 知识库管理</span>
        </el-menu-item>
        
        <el-menu-item index="/prompt-lab">
          <el-icon><Operation /></el-icon>
          <span>提示词实验室</span>
        </el-menu-item>
        
        <el-menu-item index="/user-manage">
          <el-icon><User /></el-icon>
          <span>C端用户管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="main-container">
      <el-header height="80px" class="layout-header">
        <div class="header-left">
          <span class="breadcrumb">{{ route.meta.title || '工作台' }}</span>
        </div>
        <div class="header-right">
          <el-dropdown trigger="click" @command="handleCommand">
            <span class="user-dropdown">
              <el-avatar :size="32" class="user-avatar">Admin</el-avatar>
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu class="dark-dropdown">
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="layout-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';
import { DataLine, Document, Operation, User, ArrowDown } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const handleCommand = (command) => {
  if (command === 'logout') {
    userStore.logout();
    router.push('/login');
  }
};
</script>

<style scoped>
.layout-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: #000000;
}

.aside-menu {
  background-color: #141414;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
}

.logo-area {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  flex-shrink: 0;
}

.logo-text {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #FFFFFF;
}

.text-accent {
  color: var(--el-color-primary);
}

.el-menu-vertical {
  border-right: none;
  flex: 1;
  padding-top: 0; /* 彻底移除多余内边距，使激活高亮框紧贴分割线 */
}

:deep(.el-menu-item.is-active) {
  background-color: rgba(0, 255, 102, 0.05) !important;
  border-right: 3px solid var(--el-color-primary);
}

.layout-header {
  background-color: #141414;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
}

.breadcrumb {
  font-size: 16px;
  color: #FFFFFF;
  font-weight: 500;
}

.user-dropdown {
  cursor: pointer;
  display: flex;
  align-items: center;
  color: #FFFFFF;
}

.user-avatar {
  background-color: var(--el-color-primary);
  color: #000000;
  font-weight: bold;
  font-size: 12px;
  margin-right: 8px;
}

.layout-main {
  background-color: #000000;
  padding: 0; 
  height: calc(100vh - 80px);
  overflow: hidden; 
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}
.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>

<style>
.dark-dropdown {
  background-color: #141414 !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}
.dark-dropdown .el-dropdown-menu__item {
  color: #E5EAF3 !important;
}
.dark-dropdown .el-dropdown-menu__item:hover {
  background-color: rgba(255, 255, 255, 0.05) !important;
  color: var(--el-color-primary) !important;
}
</style>