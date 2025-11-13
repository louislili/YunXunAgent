import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/index'// 调用router
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import '@icon-park/vue-next/styles/index.css'
import 'prosemirror-view/style/prosemirror.css'
import 'animate.css'
import '@/assets/styles/prosemirror.scss'
import '@/assets/styles/global.scss'
import '@/assets/styles/font.scss'
import './themes/index.less'
import Icon from '@/plugins/icon'
import Directive from '@/plugins/directive'
// 分页组件
import Pagination from '@/components/Pagination/index.vue'
// 3D轮播图
import Carousel3d from 'vue3-carousel-3d'
import 'vue3-carousel-3d/dist/index.css'

import dayjs from 'dayjs'

// import 'amfe-flexible'
// import '@/utils/rem.js'                    

// markdown 预览 markdown解析需要的配置项目
import VMdPreview from '@kangc/v-md-editor/lib/preview'
import '@kangc/v-md-editor/lib/style/preview.css'
import githubTheme from '@kangc/v-md-editor/lib/theme/github'
import '@kangc/v-md-editor/lib/theme/style/github.css'
import hljs from 'highlight.js'
// 编辑器需要的配置项目
import VMdEditor from '@kangc/v-md-editor'
import '@kangc/v-md-editor/lib/style/base-editor.css'

VMdPreview.use(githubTheme, {
  Hljs: hljs,
})
VMdEditor.use(githubTheme, {
  Hljs: hljs,
})


const app = createApp(App)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.use(Icon)
app.use(Directive)
app.use(createPinia())
app.use(ElementPlus, { locale: zhCn })
app.use(router)
app.use(VMdPreview)
app.use(VMdEditor)
app.use(Carousel3d)

app.component('Pagination', Pagination)

app.config.globalProperties.dayjs = dayjs

app.mount('#app')
