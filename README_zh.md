

```markdown


欢迎来到yunxun项目！这是一个使用Vue 3、Vite和Element Plus构建的现代化前端项目。

## 特性

- 使用Vue 3，体验Composition API的灵活性。
- 利用Vite提供的极速开发服务器和构建工具。
- 采用Element Plus，一个为开发者、设计师和产品经理提供的基于Vue 3的组件库。

## 安装

在本地安装项目依赖之前，请确保您已经安装了[Node.js](https://nodejs.org/) (版本要求: Node.js >= 18)。

安装项目依赖并启动开发服务器：

```sh

npm install
npm run dev
```

## 使用的技术和工具

- **Vue 3**: 用于构建用户界面的渐进式JavaScript框架。
- **Vite**: 一个现代化的前端构建工具，提供极速的开发服务器和构建过程。
- **Element Plus**: 一个基于Vue 3的组件库，提供了一系列预设计的组件。

## 目录结构

```
yunxun/
│
├── public/            # 静态资源文件，如index.html
│
├── src/               # 源代码
│   ├── assets/       # 静态资源，如图片、样式表
│   ├── components/   # Vue组件
│   ├── views/        # 页面级别的Vue组件
│   ├── router/       # Vue Router配置
│   ├── store/        # Vuex状态管理
│   ├── App.vue      # 应用主组件
│   └── main.ts      # 入口文件
│
├── package.json       # 项目依赖和脚本声明
└── README_zh.md       # 项目说明文档
```


## 部署

```
dev环境 
npm run build:dev

```

```
test环境 
npm run build:test

```

```
prod环境
npm run build:prod

```

这将生成一个dist目录 把里面内容放置到 Nginx服务器上。
