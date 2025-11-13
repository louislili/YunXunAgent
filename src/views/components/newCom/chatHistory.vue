<template>
  <div class="flex-row">
    <el-input class="migpt-search-input" v-model="searchTitle" @keydown="handleKeydown" @clear="handleClear" clearable  placeholder="搜索关键词" style="width: 185px">
      <template #prefix>
        <el-icon class="el-input__icon"><search /></el-icon>
      </template>
    </el-input>
    <el-tooltip content="新建对话" placement="right">
      <div class="migpt-search-btn cursor-pointer" @click="router.push('/')">
        <img src="@/assets/images/home/icon-plus.png" alt="" />
      </div>
    </el-tooltip>
  </div>
  <div class="history-title">历史对话</div>
  <div class="chat-dialogue-history" :style="{ height: showMore ? '500px' : showReport ? '250px' : '560px' }" v-infinite-scroll="load" v-if="dialogueList.length" :infinite-scroll-distance="100">
    <div :class="{ 'chat-dialogue-item': true, 'chat-dialogue-item-active': item.id === activeTemplateId }" v-for="(item, index) in dialogueList" :key="index" @click="toChat(item)">
      <div class="chat-dialogue-title">{{ item.title }}</div>
      <div class="chat-dialogue-btn flex-row">
        <img class="mr9" src="@/assets/images/home/icon-edit.png" alt="编辑" @click.stop="handleEdit(item)" />
        <img src="@/assets/images/home/icon-delete.png" alt="删除" @click.stop="handleDetailChat(item)" />
      </div>
    </div>
  </div>
  <div class="more">
    {{ hasMore ? (isIng ? '正在加载...' : '') : '没有更多' }}
  </div>
  <div class="showmore-btn" v-if="dialogueList && dialogueList.length > 8 && showReport">
    <div v-if="!showMore" @click="changDialogueList(true)">
      展开<el-icon size="12" class="ml5"><ArrowDownBold /></el-icon>
    </div>
    <div v-if="showMore" @click="changDialogueList(false)">
      收起<el-icon size="12" class="ml5"><ArrowUpBold /></el-icon>
    </div>
  </div>
  <el-dialog v-model="dialogVisible" title="修改名称" width="482" class="add-account">
    <el-form :model="form" @submit.native.prevent="submitForm" :rules="rules" ref="formRef">
      <el-form-item label="名称" prop="title">
        <el-input v-model="form.title"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitForm">确定</el-button>
    </template>
  </el-dialog>
  <div class="mt100" v-if="showReport">
    <reportHistory />
  </div>
</template>

<script setup>
import reportHistory from './reportHistory.vue'

import { ref, watch } from 'vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'

import debounce from 'lodash/debounce'
const isIng = ref(false)
const loading = ref(false)
import axios from 'axios'
const router = useRouter()
const route = useRoute()
const props = defineProps({
  // chatListId2: Function,
  dialogueList: Array,
  getHistory: Function,
  hasMore: Boolean,
  activeTemplateId: {
    type: String,
    default: '',
  },
  showReport: {
    type: Boolean,
    default: true,
  },
})
const searchTitle = ref('')
const handleKeydown = (event) => {
  if (event.key === 'Enter') {
    props.getHistory(1, searchTitle.value)
  }
}
const handleClear = () => {
  props.getHistory(1, searchTitle.value)
}
const showMore = ref(false)
const changDialogueList = (show) => {
  showMore.value = show
}

const dialogVisible = ref(false)
const formRef = ref(null)

const form = ref({
  id: '',
  title: '',
})
// 获取知识库
const load = debounce(() => {
  console.log('searchTitle.value', props.dialogueList)

  isIng.value = true
  setTimeout(() => {
    isIng.value = false
  }, 2000)
  props.getHistory()
}, 1000)
const rules = ref({
  title: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
})
const toChat = (data) => {
  if (data.chatType == 5) {
    router.push(`/smartcreation/parsing?chatid=${data.id}&name=${data.fileName}&filePath=${encodeURIComponent(data.filePath)}&modelId=${data.modelId}`)
    return
  }
  router.push(`${data.chatType == 3 ? '/smartcreation/penandink' : data.chatType == 4 ? '/smartcreation/draw' : data.chatType == 5 ? '/smartcreation/parsing' : '/chat'}?chatid=${data.id}`)
}
const handleEdit = (item) => {
  dialogVisible.value = true

  const { id, title } = item
  form.value = {
    id,
    title,
  }
}
async function submitForm() {
  console.log('Form submitted:', form.value)
  // 这里可以添加提交表单的逻辑
  if (formRef.value) {
    // 触发表单验证
    const isFormValid = await formRef.value.validate()
    if (!isFormValid) {
      ElMessage.error('表单验证失败，请检查输入')
      return
    }
    const { id, title } = form.value

    const response = await request.put(`/knowledge/chat_history`, { id, title })

    if (response.code == 200) {
      ElMessage.success('操作成功')
      dialogVisible.value = false
      formRef.value.resetFields()

      props.getHistory(1)
    }
  }
}
// 删除会话
const handleDetailChat = (item) => {
  ElMessageBox.confirm('此操作将删除该对话, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const data = {
      id: item.id,
      chatType: 1
    }
    // 用户点击确定
    const response = await request.delete(`/knowledge/chat_history`, {data: data})
    if (response.code === 200) {
      ElMessage.success('删除成功')
      props.getHistory(1)
    }
    else {
      console.log(`操作失败: ${response.message || '未知错误'}`)
    }
  })
}

</script>

<style scoped lang="less">
.migpt-search-input {
  :deep(.el-input__wrapper) {
    background-color: #f6f6f6;
    border-radius: 8px;
    box-shadow: none;
  }
  :deep(.el-input__wrapper.is-focus) {
    border: 1px solid #6624bc;
  }
}
.migpt-search-btn {
  width: 36px;
  height: 36px;
  background: #6624bc;
  border-radius: 8px;
  margin-left: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 12px;
    height: 12px;
  }
}
.migpt-search-btn:hover {
  background: #2498bc !important;
}
.history-title {
  font-size: 16px;
  color: #2c2c36;
  line-height: 22px;
  font-weight: bold;
  margin: 12px 0 10px 0;
}
.more {
  width: 100%;
  line-height: 30px;
  font-size: 14px;
  text-align: center;
  color: #a8b0bc;
}
.showmore-btn {
  font-size: 13px;
  color: #97a1a5;
  line-height: 18px;
  margin-left: 8px;
  margin-top: 8px;
}

.chat-dialogue-history {
  // overflow-y: scroll;
  overflow: auto;
  height: 500px;
  /* 滚动条整体部分 */

  .chat-dialogue-item-active {
    background-color: #f6f6f6 !important;
    border-radius: 8px;
    color: #2c2c36 !important;
  }
  .chat-dialogue-item:hover {
    background-color: #f6f6f6;
    border-radius: 8px;
    color: #2c2c36;
  }
  .chat-dialogue-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 400;
    font-size: 14px;
    line-height: 20px;
    color: #5a6b70;
    overflow: hidden;
    cursor: pointer;
    padding: 8px;
    box-sizing: border-box;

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
      img {
        width: 16px;
        height: 16px;
      }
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
