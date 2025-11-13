<template>
  <el-header class="top-navbar">
    <div class="logo">
      <img src="/images/logo.png" class="logo" alt="User" />
    </div>
    <el-menu
      :default-active="activeIndex"
      class="navbar-menu"
      mode="horizontal"
      @select="handleSelect"
      router
    >
      <!-- 导航菜单项 -->
      <el-menu-item index="/">首页</el-menu-item>
      <el-menu-item index="/migpt" url="migpt">MI GPT</el-menu-item>
      <el-menu-item @click="preventClick">智见助手</el-menu-item>
      <!-- <el-menu-item index="/assistant">智见助手</el-menu-item> -->
      <el-menu-item @click="preventClick">CA GPT</el-menu-item>
      <el-menu-item @click="preventClick">VOC GPT</el-menu-item>
      <el-sub-menu class="chat-menu" index="">
        <template #title>行业知识管理</template>
        <el-menu-item index="/knowledge/assistant">行业知识助理</el-menu-item>
        <el-menu-item index="/knowledge/warehouse">行业知识库</el-menu-item>
      </el-sub-menu>
      <el-menu-item index="/systemsettings">系统设置</el-menu-item>

      <!-- 更多菜单项... -->
    </el-menu>
    <el-link type="info" href="https://alidocs.dingtalk.com/i/spaces/dy0mVDjYE1P2jz89/overview" target="_blank">使用手册</el-link>
    <div class="user-profile">
      <!-- 用户头像和下拉菜单 -->
      <el-dropdown @command="handleCommand">
        <span class="el-dropdown-link">
          <img src="/images/ums-admin.svg" class="user-avatar" alt="User" />
          <span class="username">AI说明书</span>

          <i class="el-icon-arrow-down el-icon--right"></i>
        </span>
        <template #dropdown>
          <el-dropdown-menu slot="dropdown">
            <!-- <el-dropdown-item command="user">个人中心</el-dropdown-item> -->
            <el-dropdown-item command="logout" divided
              >退出登录</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </el-header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  useRouter,
  type RouteLocationAsPathGeneric,
  type RouteLocationAsRelativeGeneric,
} from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()

const router = useRouter()
const activeIndex = ref('1')

function handleSelect(key: any, keyPath: any) {
  console.log('Select', key, keyPath)
  if (key == '') {
    ElMessage({
      message: '功能正在开发中，敬请期待',
      type: 'warning',
    })
    activeIndex.value = activeIndex.value

    return
  }
  activeIndex.value = key

  router.push(key)
  // 处理菜单选择逻辑
}
function preventClick() {
  ElMessage({
    message: '功能正在开发中，敬请期待',
    type: 'warning',
  })
}

function handleCommand(command: any) {
  console.log('Command', command)
  // 处理下拉菜单命令
  switch (command) {
    case 'logout':
      // 执行退出登录操作
      userStore.logout()
      // ElMessage.error("退出成功");
      
      break
    // 处理其他命令...
  }
}
</script>

<style scoped lang="less">
.top-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  background: #fff;
}

.logo {
  width: 177px;
  font-size: 20px;
  font-weight: bold;
}

.navbar-menu {
  border-bottom: none !important;
  margin: 0 50px;
  text-align: center;
  font-size: 16px;
  min-width: 780px;
  .el-menu-item,
  .el-sub-menu {
    color: #a8b0bc;
  }
  .chat-menu {
    .el-sub-menu__title {
      color: #a8b0bc !important;
    }
  }
  .el-menu-item.is-active {
    color: #021f51 !important;
    border-color: #021f51;
    font-weight: bold;
  }
}

.user-avatar {
  width: 32px;
  object-fit: cover;
}

.user-profile {
  width: 200px;
  cursor: pointer;
  .username {
    margin: 0 10px;
    font-size: 14px;
    color: #272b33;
  }
}
</style>
<style lang="less">
.chat-menu {
  .el-sub-menu__title {
    color: #a8b0bc !important;
  }
}
.chat-menu.is-active {
  .el-sub-menu__title {
    color: #021f51 !important;
    border-color: #021f51 !important;
    font-weight: bold;
  }
}
</style>
, type RouteLocationAsPathGeneric, type RouteLocationAsRelativeGeneric: string |
RouteLocationAsRelativeGeneric | RouteLocationAsPathGeneric: any
