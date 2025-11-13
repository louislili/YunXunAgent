<template>
  <div class="side-bar">
    <div>
      <div class="logo cursor-pointer" @click="router.push('/')">
        <img src="@/assets/images/home/logo.png" />
      </div>
      <el-menu :default-active="activeIndex" class="navbar-menu" mode="vertical" :collapse="true" @select="handleSelect" router>
        <el-menu-item index="/ai_setting">
          <el-icon style="font-size: 24px;"><Monitor /></el-icon>
          <div>AI中心</div>
        </el-menu-item>
        <el-menu-item index="/knowledgeBase">
          <img src="@/assets/images/home/icon-zhishiku-active.png" v-if="activeIndex === '/knowledgeBase'" />
          <img src="@/assets/images/home/icon-zhishiku.png" v-else />
          <div>训练中心</div>
        </el-menu-item>
      </el-menu>
    </div>
    <!-- <div class="help">
      <el-tooltip class="box-item" content="帮助中心" placement="right">
        <el-link type="info" href="#" target="_self">
          <img src="@/assets/images/home/icon-help.png" alt="帮助中心" />
        </el-link>
      </el-tooltip>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()

const router = useRouter()
const route = useRoute()
const activeIndex = ref('1')

function handleSelect(key: any) {
  if (key === '') {
    ElMessage({
      message: '即将上线，敬请期待',
      type: 'warning',
    })
    return
  }
  activeIndex.value = key
}
watch(
  () => route,
  () => {
    activeIndex.value = route.path
    if (route.path === '/chat') {
      activeIndex.value = '/'
    }
  },
  { immediate: true, deep: true }
)
</script>

<style scoped lang="less">
.side-bar {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-content: center;
  padding: 20px 0;
  margin: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  border: 1px solid rgba(255, 255, 255, 0.18);
  
  .logo {
    text-align: center;
    margin-bottom: 26px;
    img {
      width: 48%;
      height: 58px;
      margin-top: 14px;
      margin-bottom: 4px;
    }
  }
  .el-menu {
    border-right: none;
    background: transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    .el-menu-item {
      font-size: 12px;
      color: #ffffff;
      padding: 0 !important;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-evenly;
      line-height: 17px;
      margin-bottom: 8px;
      width: 54px;
      height: 54px;
      border-radius: 12px;
      transition: all 0.3s ease;
      
      img {
        width: 26px;
        height: 26px;
      }
      &:hover {
        color: #fff;
        border-radius: 12px !important;
        padding-left: 0 !important;
        width: 64px;
        height: 64px;
        background: rgba(140, 80, 154, 0.8);
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(140, 80, 154, 0.4);
      }
    }
    .el-menu-item :hover {
      background: transparent;
    }
    .el-menu-item.is-active {
      font-size: 12px;
      color: #8c509a;
      width: 64px;
      height: 64px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 12px;
      box-shadow: 0 5px 15px rgba(140, 80, 154, 0.2);
    }
  }

.navbar-menu {
  width: 80px;
}
  .help {
    text-align: center;
    img {
      width: 20px;
      height: 20px;
      transition: all 0.3s ease;
      &:hover {
        transform: scale(1.1);
      }
    }
  }
}

</style>
