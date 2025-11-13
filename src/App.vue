<template>
 <RouterView/>
</template>



<script lang="ts" setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useScreenStore, useMainStore, useSnapshotStore } from '@/store'
import { LOCALSTORAGE_KEY_DISCARDED_DB } from '@/configs/storage'
import { deleteDiscardedDB } from '@/utils/database'
import { isPC } from './utils/common'
import { useUserStore } from "@/store/user";

import Editor from './views/Editor/index.vue'
import Screen from './views/Screen/index.vue'
import Mobile from './views/Mobile/index.vue'

const _isPC = isPC()

const mainStore = useMainStore()
const snapshotStore = useSnapshotStore()
const { databaseId } = storeToRefs(mainStore)
const { screening } = storeToRefs(useScreenStore())

// if (import.meta.env.MODE !== 'development') {
//   window.onbeforeunload = () => null //无弹框提醒
// }

const store = useUserStore();
  // 获取token
  const miGptStore = localStorage.getItem('miGptStore')
  if(miGptStore != 'undefined'){
    const storedValue = localStorage.getItem('miGptStore');
    const savedState = storedValue ? JSON.parse(storedValue) : {};
      if (savedState) {
        // 使用 $patch 来更新状态
        store.$patch(savedState);
      }
  }
onMounted(async () => {
  await deleteDiscardedDB()
  snapshotStore.initSnapshotDatabase()
  mainStore.setAvailableFonts()


})

// 应用注销时向 localStorage 中记录下本次 indexedDB 的数据库ID，用于之后清除数据库
window.addEventListener('unload', () => {
  const discardedDB = localStorage.getItem(LOCALSTORAGE_KEY_DISCARDED_DB)
  const discardedDBList: string[] = discardedDB ? JSON.parse(discardedDB) : []

  discardedDBList.push(databaseId.value)

  const newDiscardedDB = JSON.stringify(discardedDBList)
  localStorage.setItem(LOCALSTORAGE_KEY_DISCARDED_DB, newDiscardedDB)
})
</script>

<style lang="scss">
#app {
  height: 100%;
}
/* src/styles.css */
:root {
  --el-color-primary: #000000; /* 定义主题颜色 */
}

/* 覆盖Element Plus的默认颜色 */
.el-button {
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
}
</style>