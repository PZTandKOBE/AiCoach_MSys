import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia';

// 引入 Element Plus 及 暗黑模式 CSS
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';

// 引入极简暗黑与运动绿的全局覆盖样式
import './assets/styles/global.scss';

const app = createApp(App);

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 强制为 HTML 根节点挂载暗黑类名，配合变量文件生效
document.documentElement.classList.add('dark');

app.use(createPinia());
app.use(router);
app.use(ElementPlus);

app.mount('#app');