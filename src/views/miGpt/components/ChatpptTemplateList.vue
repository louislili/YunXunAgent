<template>
  <div class="chat-dialogue-history">
    <div :class="{ 'chat-dialogue-item': true, 'chat-dialogue-item-active': item.id === activeTemplateId }" v-for="(item, index) in templateList" :key="index" @click="templateClick(item)">
      <img :src="`/images/Glass/7.png`" alt="" />

      <div class="chat-dialogue-title">{{ item.name }}</div>

      <div class="chat-dialogue-btn">
        <!-- 编辑按钮 -->
        <!-- <el-button size="large" link @click.stop="handleEdit(item)" style="width:20px;height:20px">
          <el-icon style="font-size: 20px"><Edit /></el-icon>
        </el-button> -->
      </div>
    </div>
  </div>
  <!--
  <div class="more">
    {{ hasMore ? (isIng ? "正在加载..." : "") : "没有更多" }}
  </div>
  -->
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'

import debounce from 'lodash/debounce'
const isIng = ref(false)
const loading = ref(false)
const templateList = ref([])

const router = useRouter()
const route = useRoute()
const props = defineProps({
  itemClick: Function,
  hasMore: Boolean,
  currentTemplateId: Number
})
const activeTemplateId = ref(null)
// 模板id发生变化
watch(() => props.currentTemplateId, (newValue, oldValue) => {
  if (newValue) {
    activeTemplateId.value = newValue
  }
})

async function getTemplateList() {
  const response = await request.get('/report/templateList')
  if (response.code === 200) {
    templateList.value = response.rows
  }
  else {
  }
}

const templateClick = (item) => {
  activeTemplateId.value = item.id
  props.itemClick(item)
}
const handleEdit = (item) => {
  // do nothing
}

onMounted(() => {
  getTemplateList()
})
</script>

<style scoped lang="less">
.more {
  width: 100%;
  line-height: 30px;
  font-size: 14px;
  text-align: center;
  color: #a8b0bc;
}

.chat-dialogue-history {
  // overflow-y: scroll;
  overflow: auto;
  height: 500px;
  /* 滚动条整体部分 */

  .chat-dialogue-item-active {
    background-color: #fff !important;
    border-radius: 4px;
    box-sizing:border-box;
  }
  .chat-dialogue-item:hover {
    background-color: #dde0f3;
    border-radius: 4px;
    box-sizing:border-box;
  }
  .chat-dialogue-item {
    display: flex;
    align-items: flex-start;
    justify-items: center;
    justify-content: space-between;
    font-weight: 400;
    font-size: 14px;
    color: #272b33;
    overflow: hidden;
    cursor: pointer;
    // border: 1px solid;
    padding: 10px;
    margin: 0 20px;
    // margin-bottom: 20px;
    // line-height: 20px;
    .chat-dialogue-title {
      flex: 1;
      white-space: nowrap; /* 保持文本在一行显示 */
      overflow: hidden; /* 隐藏溢出的内容 */
      text-overflow: ellipsis; /* 显示省略号 */
    }
    img {
      width: 20px;
      margin-right: 5px;
    }
    .chat-dialogue-btn {
      visibility: hidden;
    }
  }
  .chat-dialogue-item:hover {
    .chat-dialogue-btn {
      visibility: visible;
    }
  }
}
.chat-dialogue-history::-webkit-scrollbar {
  width: 7px;
  border-radius: 3.5px;
  display: none;
  opacity: 0;
}
.chat-dialogue-history:hover::-webkit-scrollbar {
  display: block;
  opacity: 1;
}
/* 滚动条轨道 */
.chat-dialogue-history::-webkit-scrollbar-track {
  background: transparent; /* 轨道颜色 */
}
/* 滚动条滑块 */
.chat-dialogue-history::-webkit-scrollbar-thumb {
  background: #bbbfc4; /* 滑块颜色 */
  border-radius: 3.5px;
}
.chat-dialogue-history::-webkit-scrollbar-thumb:hover {
  background: #555; /* 滑块悬浮效果 */
}
</style>
