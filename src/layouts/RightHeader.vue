<template>
  <div class="top-header">
    <div class="top-header-left flex-row-center">
      <div v-if="pageName" class="top-page-name">{{ pageName }}</div>
      <slot name="tipsbox"></slot>
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item v-for="(item, index) in breadcrumb" :key="index" :to="{ path: item.path }">{{ item.name }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="top-header-right">
      <div class="top-header-right-nav">
        <div v-for="(item, index) in rightNav" :key="index" class="mr8">
          <div class="rightnav-item" @click="handleClick(item)">
            {{ item.name }}
          </div>
        </div>
      </div>
      <div class="user-profile">
        <el-dropdown @command="handleCommand">
          <span class="el-dropdown-link">
            <img src="@/assets/images/cardimg/avatar.png" class="user-avatar" alt="User" />
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()
const props = defineProps({
  pageName: {
    type: String,
    default: '',
  },
  breadcrumb: {
    type: Array,
    default: () => [
      // { name: '知识库', path: '' },
      // { name: '全部知识库', path: '/knowledge/warehouse' },
    ],
  },
  rightNav: {
    type: Array,
    default: () => [
      // { name: '多端部署', path: '/multiDeploy' },
      // { name: '账号管理', path: '/systemsettings' },
    ],
  },
})
const router = useRouter()
const handleClick = (item) => {
  router.push(item.path)
}
function handleCommand(command) {
  // 处理下拉菜单命令
  switch (command) {
    case 'logout':
      // 执行退出登录操作
      userStore.logout()
      break
    default:
  }
}
</script>

<style scoped lang="scss">
.top-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
   .top-page-name {
    font-family: AlibabaPuHuiTi_2_105_Heavy;
    font-size: 24px;
    color: #2c2c36;
    line-height: 33px;
  }
  .top-header-right {
    display: flex;
    align-items: center;
    .top-header-right-nav {
      margin-right: 16px;
      display: flex;
      flex-direction: row;
      align-items: center;
      .rightnav-item {
        padding: 6px 16px;
        box-sizing: border-box;
        border-radius: 8px;
        background: #fff;
        border: 1px solid rgba(79, 89, 102, 0.12);
        font-size: 14px;
        color: #2c2c36;
        line-height: 20px;
        cursor: pointer;
        &:hover {
          border: 1px solid #6624bc;
        }
      }
    }
  }
}
.user-profile {
  cursor: pointer;
  .user-avatar {
    width: 28px;
    height: 28px;
  }
  .username {
    margin: 0 10px;
    font-size: 14px;
    color: #272b33;
  }
}
</style>
