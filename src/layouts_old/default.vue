<template>
  <div class="layout">
    <TopNavbar v-if="!screening"/>
    <el-main class="gu-content">
      <router-view />
    </el-main>
    <!-- <el-footer>这里是页脚</el-footer> -->
  </div>
</template>

<script setup>
import TopNavbar from "./TopNavbar.vue";
import { storeToRefs } from "pinia";

import {
  useScreenStore,
} from "@/store";
const { screening } = storeToRefs(useScreenStore());

// 脚本逻辑
</script>

<style scoped lang="less">
.layout {
  background: #eff3fa;
  min-height: 100%;
  /* 布局样式 */
  .gu-content {
    overflow-y: scroll;
    height: calc(100vh - 60px);
    padding: 0;
    /* 隐藏水平和垂直滚动条 */
  }
  .gu-content::-webkit-scrollbar {
    width: 0;
    height: 0;
    background: transparent;
  }
}
</style>
<style>
* {
  margin: 0;
  padding: 0;
}

</style>
