// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { DefaultLayout } from '../layouts' // 导入布局组件
import GptPage from '../views/gpt/index.vue'
import MiGpt from '../views/miGpt/index.vue'
import MiChat from '../views/miGpt/chat.vue'
import Assistant from '../views/knowledgeManagement/assistant.vue'
import AssistantDetail from '../views/knowledgeManagement/assistantDetail.vue'
import KnowledgeWarehouse from '../views/knowledgeManagement/warehouse.vue'
import KnowledgeWarehouseDetail from '../views/knowledgeManagement/warehouseDetail.vue'
import SystemSettings from '../views/systemSettings/index.vue'
import PdfDome from '../views/pdf/demo.vue'
import PdfGenerate from '../views/pdf/generate.vue'
import Login from '../views/login/index.vue'
import Register from '../views/register/index.vue'  
import ZjAssistant from '../views/assistant/index.vue'
import Chatppt from '../views/miGpt/chatppt.vue'
import ChatpptTemplate from '../views/miGpt/chatppt_template.vue'
import penandink from '../views/smartCreation/penandink.vue'
import draw from '../views/smartCreation/draw.vue'
import parsing from '../views/smartCreation/parsing.vue'

// import Home from '../views/home/index.vue'
import Chat from '../views/home/chat.vue'
import multiDeploy from '../views/multiDeploy/index.vue'
import intelligentApp from '../views/intelligentApp/index.vue'
import knowledgeBase from '../views/knowledgeBase/index.vue'
import allKnowledgeBase from '../views/knowledgeBase/allKnowledgeBase.vue'
import allKnowledgeDetail from '../views/knowledgeBase/detail.vue'
import handleQA from '../views/knowledgeBase/handleQA.vue'
import manageQA from '../views/knowledgeBase/manageQA.vue'
import ai_setting from '../views/knowledgeBase/ai_setting.vue'

// 定义路由配置
const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      {
        path: '',
        component: knowledgeBase,
        // meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'migpt',
        component: MiGpt,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'michat',
        component: MiChat,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'chatppt',
        component: Chatppt,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'chatpptTemplate',
        component: ChatpptTemplate,
        meta: { requiresAuth: true },
      },
      {
        path: 'knowledge/assistant',
        component: Assistant,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'knowledge/assistant/detail',
        component: AssistantDetail,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'pdfdome',
        component: PdfDome,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'pdf/generate',
        component: PdfGenerate,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },

      {
        path: 'knowledge/warehouse',
        component: KnowledgeWarehouse,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'knowledge/warehouse/detail',
        component: KnowledgeWarehouseDetail,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'systemsettings',
        component: SystemSettings,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'assistant',
        component: ZjAssistant,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'smartcreation/penandink',
        component: penandink,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'smartcreation/draw',
        component: draw,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'smartcreation/parsing',
        component: parsing,
        meta: { requiresAuth: true }, // 你可以在路由元数据中设置额外的条件
      },
      {
        path: 'chat',
        component: Chat,
      },
      {
        path: 'multiDeploy',
        component: multiDeploy,
      },
      {
        path: 'intelligentApp',
        component: intelligentApp,
      },
      {
        path: 'knowledgeBase',
        component: knowledgeBase,
      },
      {
        path: 'allKnowledgeBase',
        component: allKnowledgeBase,
      },
      {
        path: 'allKnowledgeDetail',
        component: allKnowledgeDetail,
      },
      {
        path: 'knowledgeBase/handleQA',
        component: handleQA,
      },
      {
        path: 'knowledgeBase/manageQA',
        component: manageQA,
      },
      {
        path: 'ai_setting',
        component: ai_setting,
      }
      // ... 其他使用 DefaultLayout 的子路由
    ],
  },
  {
    path: '/login',
    name: 'login',
    component: Login,
  },
  {
    path: '/register',
    name: 'register',
    component: Register
  },
]

const router = createRouter({
  history: createWebHistory(),
  //   history: createWebHistory(process.env.BASE_URL),
  routes,
})

// 全局前置守卫示例
// router.beforeEach((to, from, next) => {
//   // 检查路由元数据中的权限要求
//   if (to.meta.requiresAuth) {
//     // 假设有一个方法检查用户是否登录
//     if (!isLoggedIn()) {
//       next({ path: '/login' }); // 如果未登录，则重定向到登录页面
//     } else {
//       next(); // 如果已登录，继续前往目标路由
//     }
//   } else if (to.meta.requiresAdmin && !isAdministrator()) {
//     // 如果需要管理员权限但当前用户不是管理员
//     next('/unauthorized'); // 重定向到无权限访问页面
//   } else {
//     next(); // 没有特殊权限要求，继续前往目标路由
//   }
// });

export default router
