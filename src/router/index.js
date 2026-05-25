import { createRouter, createWebHistory } from 'vue-router';
import { getToken } from '../utils/auth';
import Layout from '@/components/layout/index.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/login/index.vue'),
    meta: { hidden: true }
  },
  {
    path: '/',
    component: Layout, // 将 Layout 作为父路由组件
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/dashboard/index.vue'),
        meta: { title: '数据大盘监控', requiresAuth: true }
      },
      {
        path: 'knowledge-base',
        name: 'KnowledgeBase',
        component: () => import('../views/knowledge-base/index.vue'),
        meta: { title: 'RAG 知识库管理', requiresAuth: true }
      },
      {
        path: 'prompt-lab',
        name: 'PromptLab',
        component: () => import('../views/prompt-lab/index.vue'),
        meta: { title: '提示词实验室', requiresAuth: true }
      },
      {
        path: 'user-manage',
        name: 'UserManage',
        component: () => import('../views/user-manage/index.vue'),
        meta: { title: 'C端用户管理', requiresAuth: true }
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 全局路由鉴权白名单
const whiteList = ['/login'];

router.beforeEach((to, from, next) => {
  const hasToken = getToken();

  if (hasToken) {
    if (to.path === '/login') {
      next({ path: '/' });
    } else {
      next();
    }
  } else {
    if (whiteList.includes(to.path)) {
      next();
    } else {
      next(`/login`);
    }
  }
});

export default router;