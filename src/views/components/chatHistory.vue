<template>
  <div
    class="chat-dialogue-history"
    v-infinite-scroll="load"
    v-if="dialogueList.length"
    :infinite-scroll-distance="100"
  >
    <div
      class="chat-dialogue-item"
      v-for="(item, index) in dialogueList"
      :key="index"
      @click="toChat(item)"
    >
      <!-- <img :src="item.url" alt="" /> -->
      <img :src="`/images/Glass/${item.chatType}.png`" alt="" />

      <div class="chat-dialogue-title">{{ item.title }}</div>
      <div class="chat-dialogue-btn">
        <el-button size="large" link @click.stop="handleEdit(item)">
          <el-icon style="font-size: 20px"><Edit /></el-icon>
        </el-button>
        <el-button
          size="large"
          style="font-size: 20px"
          type="danger"
          link
          @click.stop="handleDetailChat(item)"
        >
          <el-icon><DeleteFilled /></el-icon>
        </el-button>
      </div>
    </div>
  </div>
  <div class="more">
    {{ hasMore ? (isIng ? "正在加载..." : "") : "没有更多" }}
  </div>
  <el-dialog
    v-model="dialogVisible"
    title="修改名称"
    width="482"
    class="add-account"
  >
    <el-form
      :model="form"
      @submit.native.prevent="submitForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item label="名称" prop="title">
        <el-input v-model="form.title"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitForm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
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
})

const dialogVisible = ref(false)
const formRef = ref(null)

const form = ref({
  id: '',
  title: '',
})
// 获取知识库
const load = debounce(() => {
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
    router.push(
      `/smartcreation/parsing?chatid=${
        data.id
      }&name=${
        data.fileName
      }&filePath=${
        encodeURIComponent(data.filePath)
      }&modelId=${
        data.modelId
      }`
    )
    return
  }
  router.push(
    `${data.chatType == 3 ? '/smartcreation/penandink' : data.chatType == 4 ? '/smartcreation/draw' : data.chatType == 5 ? '/smartcreation/parsing' : '/michat'}?chatid=${
      data.id
    }`
  )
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

    const response = await request.put(`/system/chat_list`, { id, title })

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
  console.log(item)
  ElMessageBox.confirm('此操作将删除该对话, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    // 用户点击确定
    const response = await request.delete(`/system/chat_list/${item.id}`)
    if (response.code === 200) {
      console.log('操作成功')
      ElMessage.success('删除成功')

      props.getHistory(1)
    }
    else {
      console.log(`操作失败: ${response.message || '未知错误'}`)
    }
  })
}

const propertyName = ref()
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
    margin-bottom: 20px;
    line-height: 20px;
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
      visibility:visible;

    }
  }
}
.chat-dialogue-history::-webkit-scrollbar {
  width: 7px;
  border-radius: 3.5px;
  display: none;
  opacity: 0;
}
.chat-dialogue-history:hover::-webkit-scrollbar{
  display:block;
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
