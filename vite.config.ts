import path from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

import babel from 'vite-plugin-babel'


// import postCssPxToRem from 'postcss-pxtorem'

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: '0.0.0.0', // 允许外部IP访问
  },
  base: '/',
  plugins: [
    vue(),
    babel(),
  ],
  build: {
    target: 'es2015',
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        //  生产环境时移除console
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @import '@/assets/styles/variable.scss';
          @import '@/assets/styles/mixin.scss';
          @import '@/assets/styles/common.scss';
        `,
      },
    },
    // postcss: {
    //   plugins: [
    //     postCssPxToRem({
    //       // 自适应，px>rem转换
    //       rootValue: 16, // pc端建议：192，移动端建议：75；设计稿宽度的1 / 10
    //       propList: ['*', '!border'], // 除 border 外所有px 转 rem // 需要转换的属性，这里选择全部都进行转换
    //       // selectorBlackList: ['.norem'],
    //       // selectorBlackList: [/^\.chat-content-right-box/], // 排除 .chat-content-right-box 及其子元素
    //       exclude: (e) => {
    //         if (/src\/views\/home\/index/.test(e)) {
    //           return false // 包含这个路径的文件不进行排除，即在这些文件中应用转换
    //         }
    //         return true
    //       },
    //       unitPrecision: 5, // 转换后的精度，即小数点位数
    //       replace: true, // 是否直接更换属性值而不添加备份属性
    //       mediaQuery: false, // 是否在媒体查询中也转换px为rem
    //       minPixelValue: 0, // 设置要转换的最小像素值
    //     })
    //   ]
    // }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['vue'],
  },
})
