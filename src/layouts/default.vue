<template>
  <div class="layout">
    
    <SideBar v-if="!screening" class="sidebar-container" />
   
    <div class="main-container">
      <!-- <RightHeader class="right-header-container">
        <template #breadcrumb></template>
        <template #rightnav></template>
      </RightHeader> -->
      <router-view />
    </div>
  </div>
</template>

<script setup>
import RightHeader from './RightHeader.vue'
import SideBar from './SideBar.vue'
import { storeToRefs } from 'pinia'

import { useScreenStore } from '@/store'
const { screening } = storeToRefs(useScreenStore())

// 脚本逻辑
</script>
<style scoped lang="less">
.layout {
  min-height: 100%;
  height: 100%;
  display: flex;
  flex-direction: row;
  box-sizing: border-box;
  .sidebar-container {
    width: 86px;
    background: linear-gradient(180deg, #8f44ff 0%, #c8a8f9 100%);
  }
  .main-container {
    width: 100%;
    height: 100%;
    // overflow-y: scroll;
    box-sizing: border-box;
    box-shadow: inset -1px 0px 0px 0px rgba(0, 0, 0, 0.1);
    // border-radius: 12px;
    background-color: #fff;
    display: flex;
    flex-direction: column;
  }
}
</style>

