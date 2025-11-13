<template>
  <Screen v-if="screening" />
  <Editor v-else-if="_isPC" />
  <Mobile v-else />
</template>

<script lang="ts" setup>
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import {
  useScreenStore,
  useMainStore,
  useSnapshotStore,
  useSlidesStore,
} from "@/store";
import { LOCALSTORAGE_KEY_DISCARDED_DB } from "@/configs/storage";
import { deleteDiscardedDB } from "@/utils/database";
import { isPC } from "../../utils/common";
import Editor from "../Editor/index.vue";
import Screen from "../Screen/index.vue";
import Mobile from "../Mobile/index.vue";
import axios from "axios";
const _isPC = isPC();

const mainStore = useMainStore();
const snapshotStore = useSnapshotStore();
const { databaseId } = storeToRefs(mainStore);
const { screening } = storeToRefs(useScreenStore());
const store = useSlidesStore();
if (import.meta.env.MODE !== "development") {
  window.onbeforeunload = () => false;
}
// 恢复上次编辑
async function getInitialState() {
  const url = new URL(window.location.href);
  // 获取查询参数 'a' 的值 type 1 的时候是从生成ppt跳转过来 不用清除本地数据
  const filePath = url.searchParams.get("url") || "";
  const type = url.searchParams.get("type") || "";

  if (filePath) {
    try {
      await axios.get(filePath).then((response) => {
        if (!response) {
          return;
        }
        let data = JSON.parse(JSON.stringify(response.data["_object"]));
        store.$patch((state) => {
          state.title = data.title;
          state.editId = data.editId;
          state.elIdList = data.elIdList;
          state.slideIndex = data.slideIndex;
          state.slides = data.slides;
          state.theme = data.theme;
          state.viewportRatio = data.viewportRatio;
        });
      });
    } catch (error) {
      console.error("Error fetching slides data:", error);
    }
  } else if(type !== "1") {
    store.$reset();
  }
}
getInitialState();
onMounted(async () => {
  await deleteDiscardedDB();
  snapshotStore.initSnapshotDatabase();
  mainStore.setAvailableFonts();
});

// 应用注销时向 localStorage 中记录下本次 indexedDB 的数据库ID，用于之后清除数据库
window.addEventListener("unload", () => {
  const discardedDB = localStorage.getItem(LOCALSTORAGE_KEY_DISCARDED_DB);
  const discardedDBList: string[] = discardedDB ? JSON.parse(discardedDB) : [];

  discardedDBList.push(databaseId.value);

  const newDiscardedDB = JSON.stringify(discardedDBList);
  localStorage.setItem(LOCALSTORAGE_KEY_DISCARDED_DB, newDiscardedDB);
});
</script>

<style lang="scss">
#app {
  height: 100%;
}
</style>
