<template>
  <div class="history-title">研究报告生成助手</div>
  <div class="chat-dialogue-history" v-if="reportList.length" :infinite-scroll-distance="100">
    <div :class="{ 'chat-dialogue-item': true }" v-for="(item, index) in reportList" :key="index" @click="toPage(item)">
      <img src="@/assets/images/home/icon-pdf.png" alt="" />
      <div class="chat-dialogue-title">{{ item.name }}</div>
      <!-- 1、竞争对手分析-跳转/chatpptTemplate页面，无编辑操作；2、AI 研究报告生成助手-跳转/chatppt，编辑跳转/pdfdome -->
      <div class="chat-dialogue-btn flex-row" v-if="item.filePath">
        <img class="mr9" src="@/assets/images/home/icon-edit.png" alt="编辑" @click.stop="toPdf(item.filePath, item.id)" />
        <img src="@/assets/images/home/icon-delete.png" alt="删除" @click.stop="deleteReport(item.id)" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'

const loading = ref(false)
import axios from 'axios'
const router = useRouter()
const route = useRoute()

const miGpt = ref([]) // 竞争对手分析
const miGptTemplates = ref([]) // AI 研究报告生成助手
const reportList = ref([]) // 报告列表
onMounted(() => {
  getReport()
})
function getReport() {
  const promises = []
  promises.push(
    request.get('/system/report/list').then((response) => {
      if (response.code !== 200) {
        ElMessage.error(response.msg)
      }
      else {
        miGpt.value = response.rows
      }
    })
  )
  promises.push(
    request.get('/report/templateList').then((response) => {
      if (response.code !== 200) {
        ElMessage.error(response.msg)
      }
      else {
        miGptTemplates.value = response.rows
      }
    })
  )

  Promise.allSettled(promises)
    .then(() => {
      reportList.value = miGptTemplates.value.concat(miGpt.value)
    })
    .catch(() => {
      loading.value = false
    })
}
const deleteReport = (id) => {
  // 弹出确认框
  ElMessageBox.confirm('此操作将永久删除该文件, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      // 用户点击确定
      // 在这里执行删除操作
      request.delete('/system/report/' + id)
        .then((response) => {
          // 假设 response.data 包含从服务器返回的 token
          if (response.code !== 200) {
          }
          else {
            getReport()
            ElMessage.success('删除成功')
          }
        })
        .catch((error) => {})
    })
    .catch(() => {
      // 用户点击取消
      console.log('取消删除')
    })
}
const toPdf = (data, id) => {
  console.log(data, '----data')
  if (data) {
    sessionStorage.setItem('fileUuid', data)
  }
  else {
    sessionStorage.setItem('fileUuid', '')
  }
  if (id) {
    router.push('/pdfdome?id=' + id + '&url=' + encodeURIComponent(data))
  }
  else {
    router.push('/pdfdome')
  }
}
const toPage = (item) => {
  const filePath = item.filePath
  const name = item.name
  const id = item.id
  if (filePath) {
    router.push('/chatppt?p=' + encodeURIComponent(filePath) + '&name=' + name)
  }
  else {
    router.push(`/chatpptTemplate?id=${id}&name=${name}`)
  }
}
</script>

<style scoped lang="less">
.migpt-search-input {
  :deep(.el-input__wrapper) {
    background-color: #f6f6f6;
    border-radius: 8px;
    box-shadow: none;
  }
}
.migpt-search-btn {
  width: 36px;
  height: 36px;
  line-height: 36px;
  text-align: center;
  background: #6624bc;
  border-radius: 8px;
  margin-left: 7px;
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
  height: 38%;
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
      margin-right: 8px;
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
